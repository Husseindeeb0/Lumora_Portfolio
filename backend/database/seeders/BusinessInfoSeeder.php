<?php

namespace Database\Seeders;

use App\Features\BusinessInfo\Enums\ContactDetailType;
use App\Features\BusinessInfo\Enums\SocialPlatform;
use App\Features\BusinessInfo\Enums\Weekday;
use App\Features\BusinessInfo\Models\ContactDetail;
use App\Features\BusinessInfo\Models\Phone;
use App\Features\BusinessInfo\Models\SocialLink;
use App\Features\BusinessInfo\Models\WorkingHour;
use App\Features\BusinessInfo\Services\BusinessInfoService;
use Illuminate\Database\Seeder;

class BusinessInfoSeeder extends Seeder
{
    /**
     * Sample contact info for local development (invented numbers, addresses and links).
     * Not called by DatabaseSeeder, so production never gets it: run it with
     * php artisan db:seed --class=BusinessInfoSeeder
     * Each table is filled only while it is empty, so it never mixes with data added in the dashboard.
     */
    public function run(BusinessInfoService $businessInfoService): void
    {
        if (! Phone::query()->exists()) {
            // The first phone is the primary one, like the service does for the first phone added.
            foreach (['+961 1 000 101', '+961 70 000 202', '+961 3 000 303'] as $index => $number) {
                Phone::create(['number' => $number, 'is_primary' => $index === 0, 'sort_order' => $index + 1]);
            }
        }

        if (! ContactDetail::query()->exists()) {
            $details = [
                [ContactDetailType::Email, 'info@lumora.test'],
                [ContactDetailType::Email, 'bookings@lumora.test'],
                [ContactDetailType::Location, '12 Sample Street, Beirut, Lebanon'],
            ];

            foreach ($details as $index => [$type, $value]) {
                ContactDetail::create(['type' => $type, 'value' => $value, 'sort_order' => $index + 1]);
            }
        }

        if (! SocialLink::query()->exists()) {
            $links = [
                SocialPlatform::Instagram,
                SocialPlatform::Facebook,
                SocialPlatform::TikTok,
                SocialPlatform::WhatsApp,
            ];

            foreach ($links as $index => $platform) {
                SocialLink::create([
                    'platform' => $platform,
                    'url' => "https://example.com/lumora-{$platform->value}",
                    'sort_order' => $index + 1,
                ]);
            }
        }

        if (! WorkingHour::query()->exists()) {
            // Sunday has no row, so it shows as closed.
            foreach (Weekday::cases() as $day) {
                if ($day === Weekday::Sunday) {
                    continue;
                }

                WorkingHour::create([
                    'day' => $day,
                    'opens_at' => '10:00',
                    'closes_at' => $day === Weekday::Saturday ? '18:00' : '20:00',
                ]);
            }
        }

        $businessInfoService->clearCache();
    }
}
