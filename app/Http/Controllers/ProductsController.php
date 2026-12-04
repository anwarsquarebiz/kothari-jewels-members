<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductsController extends Controller
{
    /**
     * Display a listing of products accessible to the authenticated user.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $sort = $request->string('sort')->toString();

        // Get products the user has access to
        $query = $user->accessibleProducts()
            ->with(['images', 'categories', 'primaryImage'])
            ->withCount('images');

        match ($sort) {
            'price-low' => $query->orderBy('products.price')->orderBy('products.id'),
            'price-high' => $query->orderByDesc('products.price')->orderBy('products.id'),
            'name' => $query->orderBy('products.title')->orderBy('products.id'),
            default => $query->orderByDesc('products.created_at')->orderByDesc('products.id'),
        };

        // Filter by category if provided
        if ($request->filled('category')) {
            $query->whereHas('categories', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        // Search functionality
        if ($request->filled('search')) {
            $searchTerm = $request->search;
            $query->where(function ($q) use ($searchTerm) {
                $q->where('title', 'like', "%{$searchTerm}%")
                    ->orWhere('short_description', 'like', "%{$searchTerm}%")
                    ->orWhere('long_description', 'like', "%{$searchTerm}%");
            });
        }

        // Price range filter (strip commas cleanly if formatted e.g. 5,00,000)
        $minPriceRaw = str_replace([',', ' '], '', (string) $request->input('min_price', ''));
        $maxPriceRaw = str_replace([',', ' '], '', (string) $request->input('max_price', ''));

        if ($minPriceRaw !== '' && is_numeric($minPriceRaw)) {
            $query->where('price', '>=', (float) $minPriceRaw);
        }
        if ($maxPriceRaw !== '' && is_numeric($maxPriceRaw)) {
            $query->where('price', '<=', (float) $maxPriceRaw);
        }

        $products = $query->paginate(12)->withQueryString();

        // Get categories for filter
        $categories = Category::active()
            ->whereHas('products', function ($q) use ($user) {
                $q->where('products.is_archived', false)
                    ->whereHas('usersWithAccess', function ($userQuery) use ($user) {
                        $userQuery->where('user_id', $user->id);
                    });
            })
            ->orderBy('name')
            ->get();

        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'category' => $request->category,
                'search' => $request->search,
                'min_price' => $minPriceRaw !== '' ? $minPriceRaw : null,
                'max_price' => $maxPriceRaw !== '' ? $maxPriceRaw : null,
                'sort' => in_array($sort, ['price-low', 'price-high', 'name'], true) ? $sort : 'newest',
            ],
        ]);
    }

    /**
     * Display the specified product.
     */
    public function show(Request $request, $categorySlug, $productSlug)
    {
        $user = auth()->user();

        // Find active (non-archived) product by slug
        $product = Product::where('slug', $productSlug)
            ->where('is_archived', false)
            ->with(['images', 'categories', 'details', 'activeDetails'])
            ->firstOrFail();

        // Check if user has access to this product
        if (! $user->hasProductAccess($product)) {
            abort(403, 'You do not have access to this product.');
        }

        // Verify the category slug matches
        $category = $product->categories()
            ->where('slug', $categorySlug)
            ->firstOrFail();

        // Get related products (same category, accessible to user)
        $relatedProducts = $user->accessibleProducts()
            ->whereHas('categories', function ($q) use ($category) {
                $q->where('categories.id', $category->id);
            })
            ->where('products.id', '!=', $product->id)
            ->with(['images', 'categories'])
            ->limit(4)
            ->get();

        return Inertia::render('Products/Show', [
            'product' => $product,
            'category' => $category,
            'relatedProducts' => $relatedProducts,
        ]);
    }
}
