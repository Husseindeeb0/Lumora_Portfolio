<?php

namespace App\Features\Testimonials\Requests;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The public testimonial form. Anyone can send one, admins included; it always starts pending.
 */
class StoreTestimonialRequest extends FormRequest
{
    /**
     * A hidden form field real visitors never see or fill. Spam bots fill every field.
     */
    private const HONEYPOT_FIELD = 'website';

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'role' => ['required', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:2000'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'image' => ImageRule::optional(ImageProfile::Standard),
        ];
    }

    /**
     * True when the hidden honeypot field was filled in, so a bot sent the form.
     * It is not a validation rule on purpose: an error would tell the bot it was caught.
     */
    public function isFromBot(): bool
    {
        return $this->filled(self::HONEYPOT_FIELD);
    }
}
