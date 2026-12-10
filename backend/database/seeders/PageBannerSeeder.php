<?php

namespace Database\Seeders;

use App\Features\PageBanners\Enums\PageBannerKey;
use App\Features\PageBanners\Models\PageBanner;
use Illuminate\Database\Seeder;

class PageBannerSeeder extends Seeder
{
    /**
     * Create the predefined rows. Existing rows are left unchanged.
     */
    public function run(): void
    {
        foreach (PageBannerKey::cases() as $key) {
            PageBanner::firstOrCreate(['key' => $key], ['title' => $key->title()]);
        }
    }
}
