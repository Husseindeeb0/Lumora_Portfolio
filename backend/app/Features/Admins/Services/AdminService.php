<?php

namespace App\Features\Admins\Services;

use App\Features\Admins\DTOs\CreateAdminData;
use App\Features\Admins\DTOs\UpdateAdminData;
use App\Features\Admins\Models\Admin;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminService
{
    /**
     * @return Collection<int, Admin>
     */
    public function getAdmins(): Collection
    {
        return Admin::query()
            ->select(['admin_id', 'name', 'email', 'created_at'])
            ->orderBy('name')
            ->get();
    }

    public function createAdmin(CreateAdminData $data): Admin
    {
        return Admin::create([
            'name' => $data->name,
            'email' => $data->email,
            'password' => $data->password,
        ]);
    }

    /**
     * Edit any admin, including yourself. A new password logs that admin out everywhere,
     * except in the session making this request.
     */
    public function updateAdmin(Admin $admin, UpdateAdminData $data, ?string $currentSessionId): Admin
    {
        DB::transaction(function () use ($admin, $data, $currentSessionId) {
            $admin->name = $data->name;
            $admin->email = $data->email;

            if ($data->password !== null) {
                $admin->password = $data->password;
                // A new remember token makes old "Remember me" cookies stop working.
                $admin->setRememberToken(Str::random(60));
                $this->endSessions($admin, $currentSessionId);
            }

            $admin->save();
        });

        return $admin;
    }

    /**
     * Refused (409) for your own account and for the last admin.
     */
    public function deleteAdmin(Admin $admin, Admin $actingAdmin): void
    {
        if ($admin->is($actingAdmin)) {
            abort(409, 'You cannot delete your own account.');
        }

        DB::transaction(function () use ($admin) {
            if (Admin::query()->count() <= 1) {
                abort(409, 'At least one admin account must remain.');
            }

            $this->endSessions($admin, null);
            $admin->delete();
        });
    }

    /**
     * Log an admin out of their sessions, except the one with $keepSessionId.
     * Sessions are rows in the database only when SESSION_DRIVER=database.
     */
    private function endSessions(Admin $admin, ?string $keepSessionId): void
    {
        if (config('session.driver') !== 'database') {
            return;
        }

        DB::table(config('session.table', 'sessions'))
            ->where('user_id', $admin->admin_id)
            ->when($keepSessionId, fn ($query) => $query->where('id', '!=', $keepSessionId))
            ->delete();
    }
}
