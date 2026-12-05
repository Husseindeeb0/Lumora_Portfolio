<?php

namespace App\Features\HomeContent\Requests\WorkSteps;

use App\Integrations\Images\ImageRules;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWorkStepRequest extends FormRequest
{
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
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:1000'],
            // Left out: the current image is kept.
            'image' => ImageRules::optional(),
        ];
    }
}
