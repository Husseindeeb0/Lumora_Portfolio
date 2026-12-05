<?php

namespace App\Features\HomeContent\Models;

use App\Features\HomeContent\Enums\SliderType;
use Illuminate\Database\Eloquent\Model;

class Slider extends Model
{
    protected $table = 'sliders';

    protected $primaryKey = 'slider_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'image',
        'type',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => SliderType::class,
            'sort_order' => 'integer',
        ];
    }
}
