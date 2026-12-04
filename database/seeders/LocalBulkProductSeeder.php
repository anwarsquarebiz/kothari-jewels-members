<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class LocalBulkProductSeeder extends Seeder
{
    /**
     * Seed 55 luxury jewellery products strictly in the local environment
     * for testing the admin panel, 4x4 jewellery grid, and >16 blur threshold.
     */
    public function run(): void
    {
        if (! app()->environment('local')) {
            $this->command?->warn('LocalBulkProductSeeder skipped: only allowed in local environment.');
            return;
        }

        $categoryDefs = [
            'rings' => ['name' => 'Rings', 'description' => 'Exquisite rings for every occasion', 'position' => 1],
            'necklaces' => ['name' => 'Necklaces', 'description' => 'Stunning necklaces and pendants', 'position' => 2],
            'earrings' => ['name' => 'Earrings', 'description' => 'Beautiful earrings to complement your style', 'position' => 3],
            'bracelets' => ['name' => 'Bracelets', 'description' => 'Elegant bracelets and bangles', 'position' => 4],
        ];

        $categories = [];
        foreach ($categoryDefs as $slug => $data) {
            $categories[$slug] = Category::firstOrCreate(
                ['slug' => $slug],
                [
                    'name' => $data['name'],
                    'description' => $data['description'],
                    'position' => $data['position'],
                    'is_active' => true,
                ]
            );
        }

        $imagePool = [
            'images/landing/emerald-heart-earrings.webp',
            'images/landing/ruby-collar.webp',
            'images/landing/deco-earrings.webp',
            'images/landing/pearl-necklace.webp',
            'images/landing/emerald-bracelet.webp',
            'images/landing/ruby-drop-earrings.webp',
            'images/landing/coil-earrings.webp',
            'images/landing/emerald-ring.webp',
            'images/landing/onyx-earrings.webp',
            'images/landing/diamond-vine.webp',
            'images/landing/ruby-flower-earrings.webp',
            'images/landing/pearl-earring.webp',
            'images/landing/baguette-hoops.webp',
            'images/landing/emerald-necklace.webp',
            'images/landing/swirl-hoops.webp',
            'images/landing/paisley-earrings.webp',
            'images/landing/ruby-star-earrings.webp',
            'images/landing/pearl-onyx-earrings.webp',
            'images/landing/emerald-vine-earrings.webp',
            'images/landing/emerald-line-bracelet.webp',
            'media/product/1.jpg',
            'media/product/2.jpg',
            'media/product/3.jpg',
            'media/product/4.jpg',
            'media/product/5.jpg',
            'media/product/6.jpg',
            'media/product/7.jpg',
            'media/product/8.jpg',
            'media/product/9.jpg',
            'media/product/10.jpg',
            'media/product/11.jpg',
            'media/product/13.jpg',
            'media/product/14.jpg',
            'media/product/15.jpg',
            'media/product/16.jpg',
        ];

        $titles = [
            'Colombian Emerald Solitaire Ring',
            'Burmese Ruby & Baguette Drops',
            'Keshi Pearl Chandelier Earrings',
            'Old Mine Diamond Vine Bracelet',
            'Onyx & Diamond Geometric Studs',
            'Zambian Emerald Wave Collar',
            'Marquise Diamond Coil Hoops',
            'Burmese Ruby Cluster Ring',
            'Natural Basra Pearl Strand',
            'Emerald Cut Diamond Tennis Line',
            'Rose Cut Diamond Paisley Drops',
            'Cabochon Emerald & Gold Cuff',
            'Pigeon Blood Ruby Heart Studs',
            'South Sea Pearl Swirl Drops',
            'Step-Cut Emerald Cocktail Ring',
            'Art Deco Onyx & Diamond Drops',
            'Baguette Diamond Swirl Hoops',
            'Emerald Vine Cascade Earrings',
            'Burmese Ruby & Pearl Star Studs',
            'Yellow Gold Emerald Bezel Ring',
            'Briolettes Diamond Tassel Collar',
            'Black Onyx & Keshi Drops',
            'Asscher Diamond Halo Pendant',
            'Cushion Emerald Line Bracelet',
            'Ruby & Enamel Wing Earrings',
            'Pear Emerald Heritage Choker',
            'Fancy Shape Diamond Cluster Ring',
            'Cultured Pearl & Diamond Brooch',
            'Malachite & Diamond Bezel Ring',
            'Graduated Emerald Drop Necklace',
            'European Cut Diamond Eternity Band',
            'Burmese Ruby Floral Studs',
            'Baroque Pearl & Gold Hoops',
            'Oval Emerald Three-Stone Ring',
            'Diamond & Coral Cabochon Drops',
            'Octagonal Emerald Signet Ring',
            'Tapered Baguette Diamond Bangle',
            'Carved Ruby & Emerald Tassels',
            'Pearl & Diamond Ribbon Collar',
            'Green Onyx Cushion Pendant',
            'Navette Diamond Ear Climbers',
            'Zambian Emerald & Pearl Drops',
            'Shield Cut Diamond Solitaire',
            'Ruby & Diamond Scroll Bracelet',
            'Mother-of-Pearl Lotus Earrings',
            'Triple Row Diamond Riviere',
            'Emerald & Yellow Diamond Band',
            'Burmese Ruby Pavé Dome Ring',
            'Akoya Pearl & Baguette Drops',
            'Obsidian & Diamond Edge Hoops',
            'Royal Emerald & Diamond Crest',
            'Rose Gold Ruby Solitaire Ring',
            'Kite Cut Diamond Drop Earrings',
            'Keshi Pearl Waterfall Necklace',
            'Heritage Emerald Line Choker',
        ];

        $stoneCycle = [
            ['emerald', 'diamond'],
            ['ruby', 'diamond'],
            ['pearl', 'diamond'],
            ['diamond'],
            ['onyx', 'diamond'],
        ];

        $categoryKeys = array_keys($categories);

        foreach ($titles as $index => $title) {
            $num = $index + 1;
            $sku = sprintf('LOC-%03d', $num);
            $slug = Str::slug($title) . '-local-' . $num;
            $stones = $stoneCycle[$index % count($stoneCycle)];
            $catKey = $categoryKeys[$index % count($categoryKeys)];
            $imageSrc = $imagePool[$index % count($imagePool)];

            // Show first 24 items in Jewellery Page (16 visible + 8 blurred) and first 8 in Rail
            $inJewellery = $num <= 24;
            $inRail = $num <= 8;

            $product = Product::updateOrCreate(
                ['sku' => $sku],
                [
                    'title' => $title,
                    'slug' => $slug,
                    'short_description' => 'Handcrafted in Mumbai at Silverene, 32 Altamount Road.',
                    'long_description' => 'A bespoke piece from Kothari 1937 featuring hand-selected stones set in 18k gold and platinum.',
                    'currency' => 'INR',
                    'price' => (350000 + ($num * 85000)),
                    'show_in_landing_rail' => $inRail,
                    'rail_position' => $inRail ? (100 + $num) : 0,
                    'show_in_landing_jewellery' => $inJewellery,
                    'jewellery_position' => $inJewellery ? (100 + $num) : 0,
                    'landing_stones' => $stones,
                    'is_landing_feature' => false,
                    'landing_feature_bg' => null,
                ]
            );

            $product->categories()->syncWithoutDetaching([
                $categories[$catKey]->id => ['position' => 1],
            ]);

            if ($product->images()->count() === 0) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'src' => $imageSrc,
                    'is_primary' => true,
                    'position' => 1,
                ]);
            }
        }

        $this->command?->info('LocalBulkProductSeeder: seeded ' . count($titles) . ' local products (24 on Jewellery page, 8 in Rail).');
    }
}
