<?php

namespace App\Features\BusinessInfo\Requests\WorkingHours;

use App\Features\BusinessInfo\Enums\Weekday;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWorkingHourRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * One day: a day that has no working hours is shown as closed.
     * Times are "HH:MM" (24 hours); the closing time must be after the opening time.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'day' => ['required', 'integer', Rule::enum(Weekday::class), Rule::unique('working_hours', 'day')],
            'opens_at' => ['required', 'date_format:H:i'],
            'closes_at' => ['required', 'date_format:H:i', 'after:opens_at'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'day.enum' => 'The day must be a number from 1 (Monday) to 7 (Sunday).',
            'day.unique' => 'This day already has working hours. Edit them instead.',
            'closes_at.after' => 'The closing time must be after the opening time.',
        ];
    }
}
