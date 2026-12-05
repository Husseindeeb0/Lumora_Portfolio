<?php

namespace App\Features\HomeContent\Models;

use Illuminate\Database\Eloquent\Model;

class HomeContent extends Model
{
    protected $table = 'home_contents';

    protected $primaryKey = 'home_content_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'about_text',
        'about_image',
        'mission',
        'vision',
        'services_section_title',
        'extra_services_background',
    ];
}
