<?php

namespace App\Integrations\Images\Enums;

/**
 * How large an image must and may be, by where it is shown. The numbers are in config/images.php.
 */
enum ImageProfile: string
{
    /**
     * Shown across the whole screen on desktop: desktop sliders, page banners, the extra services background.
     */
    case FullWidth = 'full_width';

    /**
     * Everything else, including all mobile images.
     */
    case Standard = 'standard';

    /**
     * Narrower images are rejected, because enlarging them would make them blurry.
     */
    public function minWidth(): int
    {
        return config("images.profiles.{$this->value}.min_width");
    }

    /**
     * Wider images are scaled down to this width.
     */
    public function maxWidth(): int
    {
        return config("images.profiles.{$this->value}.max_width");
    }
}
