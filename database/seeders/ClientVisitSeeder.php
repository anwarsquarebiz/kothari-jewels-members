<?php

namespace Database\Seeders;

use App\Enums\BuyingIntent;
use App\Enums\ProductPreference;
use App\Enums\VisitPurpose;
use App\Enums\VisitSource;
use App\Models\ClientVisit;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class ClientVisitSeeder extends Seeder
{
    /**
     * Seed realistic client visit records and viewed/shortlisted items for admin testing.
     */
    public function run(): void
    {
        $creator = User::query()->whereHas('roles', fn ($q) => $q->whereIn('name', ['admin', 'manager']))->first()
            ?? User::query()->first();

        $products = Product::active()->orderBy('id')->take(12)->get()->values();

        $visits = [
            [
                'client_name' => 'Ananya Singhania',
                'client_phone' => '+91 98201 44510',
                'client_email' => 'ananya.singhania@example.com',
                'visit_date' => now()->subDays(1)->toDateString(),
                'attended_by' => 'Aarav Kothari',
                'source' => VisitSource::ExistingClient,
                'source_details' => 'Long-standing South Mumbai patron',
                'purpose' => VisitPurpose::Occasion,
                'occasion_details' => "Daughter's wedding reception in December",
                'buying_intent' => BuyingIntent::Serious,
                'product_preference' => ProductPreference::Both,
                'budget' => '₹45,00,000 – ₹75,00,000',
                'summary' => 'Shortlisted an emerald collar necklace and matching chandelier drops. Requested custom clasp adjustment and matching bangles.',
                'next_steps' => 'Share final CAD sketch for bangles and arrange private home viewing with family.',
                'follow_up_date' => now()->toDateString(), // Due today
                'follow_up_by' => 'Aarav Kothari',
                'item_notes' => [
                    'Preferred deeper Zambian emerald hue over lighter cuts',
                    'Requested extended 1.5 inch adjustable chain back',
                ],
            ],
            [
                'client_name' => 'Rohan & Meera Malhotra',
                'client_phone' => '+91 98112 77890',
                'client_email' => 'rohan.malhotra@example.com',
                'visit_date' => now()->subDays(3)->toDateString(),
                'attended_by' => 'Neha Parekh',
                'source' => VisitSource::Referral,
                'source_details' => 'Referred by Mrs. Kavita Birla',
                'purpose' => VisitPurpose::Occasion,
                'occasion_details' => '25th Wedding Anniversary',
                'buying_intent' => BuyingIntent::Serious,
                'product_preference' => ProductPreference::Ready,
                'budget' => '₹25,00,000 – ₹40,00,000',
                'summary' => 'Examined Burmese ruby rings and solitaire diamond earrings. Leaning towards a classic Burmese ruby dome ring.',
                'next_steps' => 'Send GIA certificate copy and confirm ring size 13 availability.',
                'follow_up_date' => now()->subDays(1)->toDateString(), // Overdue follow-up
                'follow_up_by' => 'Neha Parekh',
                'item_notes' => [
                    'Husband prefers yellow gold prongs with platinum band',
                    'Checking availability of matching ruby cufflinks',
                ],
            ],
            [
                'client_name' => 'Devika Poddar',
                'client_phone' => '+91 98204 33219',
                'client_email' => 'devika.poddar@example.com',
                'visit_date' => now()->subDays(5)->toDateString(),
                'attended_by' => 'Aarav Kothari',
                'source' => VisitSource::SocialMedia,
                'source_details' => 'Saw emerald heritage suite on @kothari1937official Instagram',
                'purpose' => VisitPurpose::General,
                'occasion_details' => null,
                'buying_intent' => BuyingIntent::Interested,
                'product_preference' => ProductPreference::Ready,
                'budget' => '₹12,00,000 – ₹18,00,000',
                'summary' => 'Visited after seeing the Instagram reel. Liked pearl & baguette drops and geometric diamond hoops.',
                'next_steps' => 'Send WhatsApp lookbook with pricing breakdown for 3 shortlisted pairs.',
                'follow_up_date' => now()->addDays(2)->toDateString(), // Upcoming
                'follow_up_by' => 'Neha Parekh',
                'item_notes' => [
                    'Comparing weight of Akoya drops vs clip-on backing option',
                ],
            ],
            [
                'client_name' => 'Vikramaditya Goenka',
                'client_phone' => '+91 98300 90123',
                'client_email' => 'v.goenka@example.com',
                'visit_date' => now()->subDays(9)->toDateString(),
                'attended_by' => 'Siddharth Jain',
                'source' => VisitSource::WalkIn,
                'source_details' => 'Walked in at Silverene, Altamount Road salon',
                'purpose' => VisitPurpose::Gift,
                'occasion_details' => "Wife's milestone birthday",
                'buying_intent' => BuyingIntent::Interested,
                'product_preference' => ProductPreference::Custom,
                'budget' => '₹18,00,000 – ₹28,00,000',
                'summary' => 'Looking for a bespoke sapphire and rose-cut diamond tennis bracelet with engraved initials inside the clasp.',
                'next_steps' => 'Prepare 2 stone layout trays for second appointment.',
                'follow_up_date' => now()->addDays(4)->toDateString(), // Upcoming
                'follow_up_by' => 'Siddharth Jain',
                'item_notes' => [
                    'Prefers Ceylon cornflower blue sapphires',
                ],
                'bespoke_stock_code' => 'BSP-BR-2026-04',
            ],
            [
                'client_name' => 'Zoya Merchant',
                'client_phone' => '+91 98210 65432',
                'client_email' => 'zoya.merchant@example.com',
                'visit_date' => now()->subDays(14)->toDateString(),
                'attended_by' => 'Neha Parekh',
                'source' => VisitSource::Website,
                'source_details' => 'Booked private appointment via website landing page',
                'purpose' => VisitPurpose::Occasion,
                'occasion_details' => 'Engagement cocktail',
                'buying_intent' => BuyingIntent::Serious,
                'product_preference' => ProductPreference::Ready,
                'budget' => '₹35,00,000 – ₹50,00,000',
                'summary' => 'Loved the kite-cut diamond drop earrings and emerald crest pieces for sangeet & cocktail evening.',
                'next_steps' => 'Coordinate styling trial with her bridal lehenga designer next week.',
                'follow_up_date' => now()->addDays(6)->toDateString(), // Upcoming
                'follow_up_by' => 'Aarav Kothari',
                'item_notes' => [
                    'Bringing outfit fabric swatch for undertone check',
                    'Hold piece for 7 days pending family approval',
                ],
            ],
            [
                'client_name' => 'Tara & Kabir Oberoi',
                'client_phone' => '+91 99203 11887',
                'client_email' => 'tara.oberoi@example.com',
                'visit_date' => now()->subDays(28)->toDateString(),
                'attended_by' => 'Siddharth Jain',
                'source' => VisitSource::Event,
                'source_details' => 'Met at Mumbai Private Trunk Show',
                'purpose' => VisitPurpose::General,
                'occasion_details' => null,
                'buying_intent' => BuyingIntent::Exploring,
                'product_preference' => ProductPreference::Undecided,
                'budget' => '₹8,00,000 – ₹15,00,000',
                'summary' => 'Introductory salon tour. Appreciated heritage handcraft pieces and rose-gold solitaire styles.',
                'next_steps' => 'Invite to winter high-jewellery preview.',
                'follow_up_date' => null,
                'follow_up_by' => null,
                'item_notes' => [
                    'Interested in lightweight everyday diamond hoops for travel',
                ],
            ],
        ];

        $productOffset = 0;

        foreach ($visits as $data) {
            $visit = ClientVisit::query()->updateOrCreate(
                [
                    'client_name' => $data['client_name'],
                    'visit_date' => $data['visit_date'],
                ],
                [
                    'client_phone' => $data['client_phone'],
                    'client_email' => $data['client_email'],
                    'attended_by' => $data['attended_by'],
                    'source' => $data['source'],
                    'source_details' => $data['source_details'],
                    'purpose' => $data['purpose'],
                    'occasion_details' => $data['occasion_details'],
                    'buying_intent' => $data['buying_intent'],
                    'product_preference' => $data['product_preference'],
                    'budget' => $data['budget'],
                    'summary' => $data['summary'],
                    'next_steps' => $data['next_steps'],
                    'follow_up_date' => $data['follow_up_date'],
                    'follow_up_by' => $data['follow_up_by'],
                    'created_by' => $creator?->id,
                ]
            );

            // Replace items idempotently on re-seed
            $visit->items()->delete();

            $position = 0;
            foreach ($data['item_notes'] as $note) {
                $product = $products->isNotEmpty()
                    ? $products[$productOffset % $products->count()]
                    : null;
                $productOffset++;

                $visit->items()->create([
                    'product_id' => $product?->id,
                    'stock_code' => $product?->sku ?? ('KJ-REF-' . str_pad((string) ($productOffset), 3, '0', STR_PAD_LEFT)),
                    'image' => $product?->primary_image,
                    'notes' => $note,
                    'position' => $position++,
                ]);
            }

            if (! empty($data['bespoke_stock_code'])) {
                $visit->items()->create([
                    'product_id' => null,
                    'stock_code' => $data['bespoke_stock_code'],
                    'image' => null,
                    'notes' => 'Bespoke tray sample — custom stone sourcing requested',
                    'position' => $position,
                ]);
            }
        }

        $this->command?->info('Seeded ' . count($visits) . ' client visits successfully.');
    }
}
