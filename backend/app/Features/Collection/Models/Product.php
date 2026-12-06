<?php

namespace App\Features\Collection\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $table = 'products';

    protected $primaryKey = 'product_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'description',
        'price',
        'image_path',
        'image_file_id',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
        ];
    }
}
