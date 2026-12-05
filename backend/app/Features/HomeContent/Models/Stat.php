<?php

namespace App\Features\HomeContent\Models;

use App\Features\HomeContent\Enums\StatKey;
use Illuminate\Database\Eloquent\Model;

class Stat extends Model
{
    protected $table = 'stats';

    protected $primaryKey = 'stat_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'key',
        'value',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'key' => StatKey::class,
            'value' => 'integer',
        ];
    }
}
