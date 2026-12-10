<?php

namespace App\Features\Admins\Requests;

use App\Features\Admins\Models\Admin;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: only the fields sent change. Not sending a password keeps the current one.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Admin $admin */
        $admin = $this->route('admin');

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            // The admin being edited may keep their own email.
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('admins', 'email')->ignoreModel($admin)],
            'password' => ['sometimes', 'required', 'string', Password::defaults()],
        ];
    }
}
