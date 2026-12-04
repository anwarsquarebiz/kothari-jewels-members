<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;
use Stevebauman\Purify\Facades\Purify;

class Product extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'slug',
        'short_description',
        'sku',
        'currency',
        'price',
        'is_archived',
        'long_description',
        'show_in_landing_rail',
        'rail_position',
        'show_in_landing_jewellery',
        'jewellery_position',
        'landing_stones',
        'is_landing_feature',
        'landing_feature_bg',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'price' => 'decimal:2',
        'is_archived' => 'boolean',
        'show_in_landing_rail' => 'boolean',
        'rail_position' => 'integer',
        'show_in_landing_jewellery' => 'boolean',
        'jewellery_position' => 'integer',
        'landing_stones' => 'array',
        'is_landing_feature' => 'boolean',
    ];

    /**
     * The attributes that should be automatically sanitized.
     *
     * @var array<string>
     */
    protected $purify = [
        'short_description',
        'long_description',
    ];

    /**
     * Get the product images for the product.
     */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    /**
     * Get the product details for the product.
     */
    public function details(): HasMany
    {
        return $this->hasMany(ProductDetail::class)->orderBy('position');
    }

    /**
     * Get the primary image for the product.
     */
    public function primaryImage(): BelongsTo
    {
        return $this->belongsTo(ProductImage::class, 'id', 'product_id')->where('is_primary', true);
    }

    /**
     * Get active product details for the product.
     */
    public function activeDetails(): HasMany
    {
        return $this->hasMany(ProductDetail::class)->where('is_active', true)->orderBy('position');
    }

    /**
     * Get the categories for the product.
     */
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class)
                    ->withPivot('position')
                    ->withTimestamps()
                    ->orderByPivot('position');
    }

    /**
     * Get active categories for the product.
     */
    public function activeCategories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class)
                    ->where('is_active', true)
                    ->withPivot('position')
                    ->withTimestamps()
                    ->orderByPivot('position');
    }

    /**
     * Get the primary category for the product (first assigned category).
     */
    public function primaryCategory(): BelongsToMany
    {
        return $this->belongsToMany(Category::class)
                    ->where('is_active', true)
                    ->withPivot('position')
                    ->withTimestamps()
                    ->orderByPivot('position')
                    ->limit(1);
    }

    /**
     * Get users who have access to this product.
     */
    public function usersWithAccess(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_products')->withTimestamps();
    }

    /**
     * Check if a user has access to this product.
     */
    public function userHasAccess(User $user): bool
    {
        return $this->usersWithAccess()->where('user_id', $user->id)->exists();
    }

    /**
     * Grant access to a user.
     */
    public function grantAccess(User $user): void
    {
        $this->usersWithAccess()->syncWithoutDetaching([$user->id]);
    }

    /**
     * Revoke access from a user.
     */
    public function revokeAccess(User $user): void
    {
        $this->usersWithAccess()->detach($user->id);
    }

    /**
     * Find product by slug.
     */
    public static function findBySlug(string $slug): ?self
    {
        return static::where('slug', $slug)->first();
    }

    /**
     * Boot method to auto-generate slug.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($product) {
            if (empty($product->slug)) {
                $product->slug = Str::slug($product->title);
            }
        });

        static::updating(function ($product) {
            if ($product->isDirty('title') && empty($product->slug)) {
                $product->slug = Str::slug($product->title);
            }
        });
    }

    /**
     * Get the primary image URL.
     */
    public function getPrimaryImageUrlAttribute(): ?string
    {
        $primaryImage = $this->images()->where('is_primary', true)->first();
        return $primaryImage ? $primaryImage->src : null;
    }

    /**
     * Scope a query to exclude archived products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_archived', false);
    }

    /**
     * Scope a query to only archived products.
     */
    public function scopeArchived($query)
    {
        return $query->where('is_archived', true);
    }

    /**
     * Format a number using Indian numbering commas (e.g. 44,30,000.00).
     */
    public static function formatIndianNumber(float|int|string|null $amount, int $decimals = 2): string
    {
        if ($amount === null || $amount === '') {
            return '';
        }

        $value = (float) $amount;
        $negative = $value < 0;
        $formatted = number_format(abs($value), $decimals, '.', '');
        $parts = explode('.', $formatted);
        $integerPart = $parts[0];
        $decimalPart = isset($parts[1]) ? '.' . $parts[1] : '';

        if (strlen($integerPart) > 3) {
            $lastThree = substr($integerPart, -3);
            $rest = substr($integerPart, 0, -3);
            $rest = preg_replace('/\B(?=(\d{2})+(?!\d))/', ',', $rest) ?? $rest;
            $integerPart = $rest . ',' . $lastThree;
        }

        return ($negative ? '-' : '') . $integerPart . $decimalPart;
    }

    /**
     * Get formatted price.
     */
    public function getFormattedPriceAttribute(): string
    {
        $currency = strtoupper((string) ($this->currency ?: 'INR'));
        $formatted = $currency === 'INR'
            ? self::formatIndianNumber($this->price, 2)
            : number_format((float) $this->price, 2);

        return $formatted . ' ' . $currency;
    }
}
