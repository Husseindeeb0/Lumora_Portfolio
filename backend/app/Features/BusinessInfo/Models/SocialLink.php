<?php

namespace App\Features\BusinessInfo\Models;

use App\Features\BusinessInfo\Enums\SocialPlatform;
use Illuminate\Database\Eloquent\Model;

class SocialLink extends Model
{
    protected $table = 'social_links';

    protected $primaryKey = 'social_link_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'platform',
        'url',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'platform' => SocialPlatform::class,
            'sort_order' => 'integer',
        ];
    }
}
