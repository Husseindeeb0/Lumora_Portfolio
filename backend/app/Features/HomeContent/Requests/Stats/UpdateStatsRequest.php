<?php

namespace App\Features\HomeContent\Requests\Stats;

use App\Features\HomeContent\Enums\StatKey;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStatsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * All four stats at once, as on the live dashboard:
     * { "skilled_therapists": 9, "personalized_experiences": 10, ... }
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $rules = [];

        foreach (StatKey::cases() as $key) {
            $rules[$key->value] = ['required', 'integer', 'min:0', 'max:1000000'];
        }

        return $rules;
    }
}
