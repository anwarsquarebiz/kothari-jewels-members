<?php

namespace Database\Seeders;

use App\Models\InstagramGlimpse;
use Illuminate\Database\Seeder;

class InstagramGlimpseSeeder extends Seeder
{
    /**
     * Seed curated editorial & atelier photography for "Glimpses of our collection".
     */
    public function run(): void
    {
        $posts = [
            [
                'image_url' => '/media/landing-page/expanded_3.jpg',
                'caption' => 'Emerald & diamond heritage suite — @kothari1937official',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/model-square/1.jpg',
                'caption' => 'Burmese rubies & old-cut diamonds in soft studio light',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/landing-page/expanded_4.jpg',
                'caption' => 'Fancy yellow & white diamond cascade suite',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/model-square/2.jpg',
                'caption' => 'Carved Zambian emeralds & brilliant drops',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/landing-page/contact.JPG',
                'caption' => 'Seen best in the hand · Silverene, 32 Altamount Road',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/landing-page/expanded_1.jpg',
                'caption' => 'High jewellery ruby collar — crafted by hand in Mumbai',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/landing-page/AWO03580.JPG',
                'caption' => 'A private viewing at our Altamount Road salon',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
            [
                'image_url' => '/media/Showroom 1.jpg',
                'caption' => 'Inside the house · Est. 1937, Mumbai',
                'instagram_url' => 'https://www.instagram.com/kothari1937official/',
            ],
        ];

        foreach ($posts as $index => $post) {
            InstagramGlimpse::updateOrCreate(
                ['image_url' => $post['image_url']],
                [
                    'caption' => $post['caption'],
                    'instagram_url' => $post['instagram_url'],
                    'position' => $index + 1,
                    'is_active' => true,
                ]
            );
        }

        $this->command?->info('InstagramGlimpseSeeder: seeded ' . count($posts) . ' Instagram glimpse posts.');
    }
}
