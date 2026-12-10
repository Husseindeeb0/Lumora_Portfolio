<?php

namespace App\Features\Testimonials\Requests;

use App\Features\Testimonials\Enums\TestimonialStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexTestimonialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Optional ?status=pending|approved|rejected and ?page=N.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['sometimes', Rule::enum(TestimonialStatus::class)],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }

    /**
     * Null when the list is not filtered.
     */
    public function statusFilter(): ?TestimonialStatus
    {
        return $this->has('status') ? TestimonialStatus::from($this->validated('status')) : null;
    }
}
