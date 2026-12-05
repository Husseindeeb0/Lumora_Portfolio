<?php

namespace Database\Seeders;

use App\Features\HomeContent\Enums\StatKey;
use App\Features\HomeContent\Models\HomeContent;
use App\Features\HomeContent\Models\Stat;
use App\Features\HomeContent\Models\WorkStep;
use Illuminate\Database\Seeder;

class HomeContentSeeder extends Seeder
{
    /**
     * Create the predefined rows. Existing rows are left unchanged.
     */
    public function run(): void
    {
        if (! HomeContent::query()->exists()) {
            HomeContent::create([
                'about_text' => implode("\n\n", [
                    'Lumora was created with a simple idea: everyone deserves a space to unwind, recharge, and feel cared for.',
                    'Created as a space for relaxation, wellness, and beauty, Lumora offers a carefully curated selection of spa, hair, nail, and wellness experiences in a calm and elegant environment.',
                    'Whether you are visiting for a massage, facial, hair service, nail treatment, or simply a moment to unwind, every detail has been thoughtfully designed to create an experience that feels relaxing, welcoming, and memorable.',
                    'Beauty is personal. That is why every treatment is delivered with attention to detail, professionalism, and genuine care, allowing you to take a break from the demands of everyday life and enjoy a little time for yourself.',
                    'Beyond our treatments, The Lumora Collection features a thoughtfully curated selection of beauty, wellness, fragrance, and lifestyle essentials, allowing you to bring a touch of the Lumora experience into your everyday routine.',
                    'We are more than a spa. We are a place to pause, recharge, and leave feeling refreshed.',
                ]),
                'mission' => 'Our mission is to provide a calm and elegant destination where guests can pause, recharge, and enjoy exceptional beauty, wellness, and self-care experiences.',
                'vision' => 'We envision Lumora as a destination where beauty, wellness, and timeless care come together, creating memorable experiences that leave every guest feeling renewed, confident, and truly cared for.',
                'services_section_title' => 'What We Offer',
            ]);
        }

        $steps = [
            1 => ['Personalized Consultation', "We'll help you choose the perfect treatment based on your needs and preferences."],
            2 => ['Your Experience', 'Relax while our team takes care of every detail.'],
            3 => ['Leave Refreshed', 'Enjoy a quiet moment before leaving feeling renewed and cared for.'],
        ];

        foreach ($steps as $order => [$title, $description]) {
            WorkStep::firstOrCreate(['sort_order' => $order], ['title' => $title, 'description' => $description]);
        }

        $stats = [
            StatKey::SkilledTherapists->value => 9,
            StatKey::PersonalizedExperiences->value => 10,
            StatKey::BeautyCategories->value => 15,
            StatKey::PremiumBrands->value => 20,
        ];

        foreach ($stats as $key => $value) {
            Stat::firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
