<?php

namespace App\Features\HomeContent\Enums;

use App\Integrations\Images\Enums\ImageProfile;

enum SliderType: string
{
    case Desktop = 'desktop';
    case Mobile = 'mobile';

    /**
     * Desktop sliders fill the whole screen; mobile ones follow the standard limits.
     */
    public function imageProfile(): ImageProfile
    {
        return match ($this) {
            self::Desktop => ImageProfile::FullWidth,
            self::Mobile => ImageProfile::Standard,
        };
    }
}
