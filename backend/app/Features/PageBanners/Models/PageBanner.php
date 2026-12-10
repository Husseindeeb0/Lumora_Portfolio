<?php

namespace App\Features\PageBanners\Models;

use App\Features\PageBanners\Enums\PageBannerKey;
use Illuminate\Database\Eloquent\Model;

class PageBanner extends Model
{
    protected $table = 'page_banners';

    protected $primaryKey = 'page_banner_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'key',
        'title',
        'image_path',
        'image_file_id',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'key' => PageBannerKey::class,
        ];
    }
}
