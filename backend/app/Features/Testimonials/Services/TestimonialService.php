<?php

namespace App\Features\Testimonials\Services;

use App\Features\Testimonials\DTOs\CreateTestimonialData;
use App\Features\Testimonials\Enums\TestimonialStatus;
use App\Features\Testimonials\Models\Testimonial;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

/**
 * Testimonials sent by anyone. Each starts pending; an admin approves or rejects it in the dashboard.
 */
class TestimonialService
{
    private const IMAGE_FOLDER = 'testimonials';

    public function __construct(
        private readonly ImageService $images,
    ) {}

    /**
     * Newest first, a page at a time (size in config/pagination.php).
     *
     * @return LengthAwarePaginator<int, Testimonial>
     */
    public function getTestimonials(?TestimonialStatus $status): LengthAwarePaginator
    {
        return Testimonial::query()
            ->when($status !== null, fn ($query) => $query->where('status', $status))
            ->latest('testimonial_id')
            ->paginate(config('pagination.testimonials_per_page'));
    }

    /**
     * Always pending, whoever sent it. The photo is optional.
     */
    public function createTestimonial(CreateTestimonialData $data): Testimonial
    {
        $testimonial = new Testimonial([
            'name' => $data->name,
            'role' => $data->role,
            'message' => $data->message,
            'rating' => $data->rating,
        ]);
        $testimonial->status = TestimonialStatus::Pending;

        if ($data->image === null) {
            $testimonial->save();

            return $testimonial;
        }

        $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($testimonial) {
            $testimonial->image_path = $stored->path;
            $testimonial->image_file_id = $stored->fileId;
            $testimonial->save();
        });

        return $testimonial;
    }

    public function updateTestimonial(Testimonial $testimonial, TestimonialStatus $status): Testimonial
    {
        $testimonial->update(['status' => $status]);

        return $testimonial;
    }

    public function deleteTestimonial(Testimonial $testimonial): void
    {
        DB::transaction(function () use ($testimonial) {
            $testimonial->delete();
            $this->images->delete($testimonial->image_file_id);
        });
    }
}
