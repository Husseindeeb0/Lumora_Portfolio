<?php

namespace App\Features\HomeContent\Models;

use Illuminate\Database\Eloquent\Model;

class WorkStep extends Model
{
    protected $table = 'work_steps';

    protected $primaryKey = 'work_step_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'description',
        'image_path',
        'image_file_id',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
