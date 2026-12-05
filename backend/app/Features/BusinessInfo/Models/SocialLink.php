<?php

namespace App\Features\BusinessInfo\Models;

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
    ];
}
