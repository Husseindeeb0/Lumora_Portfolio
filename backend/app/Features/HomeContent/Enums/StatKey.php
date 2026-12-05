<?php

namespace App\Features\HomeContent\Enums;

/**
 * The four predefined stats. The frontend picks each stat's fixed icon and title by its key.
 */
enum StatKey: string
{
    case SkilledTherapists = 'skilled_therapists';
    case PersonalizedExperiences = 'personalized_experiences';
    case BeautyCategories = 'beauty_categories';
    case PremiumBrands = 'premium_brands';
}
