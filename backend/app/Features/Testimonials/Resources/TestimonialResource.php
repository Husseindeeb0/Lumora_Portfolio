<?php

namespace App\Features\Testimonials\Resources;

use App\Features\Testimonials\Models\Testimonial;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * image_url is null when no photo was sent.
 *
 * @mixin Testimonial
 */
class TestimonialResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'testimonial_id' => $this->testimonial_id,
            'name' => $this->name,
            'role' => $this->role,
            'message' => $this->message,
            'rating' => $this->rating,
            'status' => $this->status,
            'image_url' => resolve(ImageService::class)->url($this->image_path),
            'created_at' => $this->created_at,
        ];
    }
}
