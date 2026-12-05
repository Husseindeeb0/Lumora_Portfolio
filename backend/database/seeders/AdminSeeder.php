<?php

namespace Database\Seeders;

use App\Features\Admins\Models\Admin;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Create the first admin from ADMIN_EMAIL and ADMIN_PASSWORD in .env.
     * An existing admin with that email is left unchanged.
     */
    public function run(): void
    {
        $admin = config('auth.first_admin');

        if (empty($admin['email']) || empty($admin['password'])) {
            $this->command?->warn('ADMIN_EMAIL or ADMIN_PASSWORD is not set in .env, so no admin was created.');

            return;
        }

        Admin::firstOrCreate(
            ['email' => mb_strtolower(trim($admin['email']))],
            ['name' => $admin['name'], 'password' => $admin['password']],
        );
    }
}
