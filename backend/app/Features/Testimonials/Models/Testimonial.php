<?php

namespace App\Features\Testimonials\Models;

use App\Features\Testimonials\Enums\TestimonialStatus;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $table = 'testimonials';

    protected $primaryKey = 'testimonial_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'role',
        'message',
        'image_path',
        'image_file_id',
        'rating',
        'status',
    ];

    protected $attributes = [
        'status' => TestimonialStatus::Pending->value,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'status' => TestimonialStatus::class,
        ];
    }
}
