<?php

namespace App\Features\BusinessInfo\Models;

use App\Features\BusinessInfo\Enums\Weekday;
use Illuminate\Database\Eloquent\Model;

class WorkingHour extends Model
{
    protected $table = 'working_hours';

    protected $primaryKey = 'working_hour_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'day',
        'opens_at',
        'closes_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'day' => Weekday::class,
        ];
    }
}
