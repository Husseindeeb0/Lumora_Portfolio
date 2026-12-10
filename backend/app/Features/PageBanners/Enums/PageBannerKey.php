<?php

namespace App\Features\PageBanners\Enums;

/**
 * The four predefined page banners. Each row is created by PageBannerSeeder.
 */
enum PageBannerKey: string
{
    case Gallery = 'gallery';
    case Contact = 'contact';
    case Services = 'services';
    case Collection = 'collection';

    /**
     * The title shown on the banner.
     */
    public function title(): string
    {
        return match ($this) {
            self::Gallery => 'Gallery',
            self::Contact => 'Contact',
            self::Services => 'Services',
            self::Collection => 'Lumora Collection',
        };
    }
}
