<?php

namespace Database\Seeders;

use App\Features\PageBanners\Models\PageBanner;
use Illuminate\Database\Seeder;

class PageBannerSeeder extends Seeder
{
    /**
     * Create the predefined rows. Existing rows are left unchanged.
     */
    public function run(): void
    {
        $pages = [
            'gallery' => 'Gallery',
            'contact' => 'Contact',
            'services' => 'Services',
            'collection' => 'Lumora Collection',
        ];

        foreach ($pages as $key => $title) {
            PageBanner::firstOrCreate(['key' => $key], ['title' => $title]);
        }
    }
}
