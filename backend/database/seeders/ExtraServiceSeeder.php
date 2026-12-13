<?php

namespace Database\Seeders;

use App\Features\HomeContent\Models\ExtraService;
use App\Features\HomeContent\Services\HomePageService;
use Illuminate\Database\Seeder;

class ExtraServiceSeeder extends Seeder
{
    /**
     * Sample extra services for local development.
     * Not called by DatabaseSeeder, so production never gets them: run it with
     * php artisan db:seed --class=ExtraServiceSeeder
     * The table is filled only while it is empty, so it never mixes with data added in the dashboard.
     */
    public function run(HomePageService $homePageService): void
    {
        if (ExtraService::query()->exists()) {
            return;
        }

        foreach (['Bridal Packages', 'Makeup', 'Eyelash Extensions', 'Waxing', 'Scalp Treatments', 'Gift Cards'] as $name) {
            ExtraService::create(['name' => $name]);
        }

        $homePageService->clearCache();
    }
}
