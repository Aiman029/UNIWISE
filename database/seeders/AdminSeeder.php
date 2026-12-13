<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_DEFAULT_EMAIL', 'admin@uniwise.com');
        $password = env('ADMIN_DEFAULT_PASSWORD', 'admin123');

        $admin = User::firstOrNew(['email' => $email]);
        if (! $admin->exists) {
            $admin->forceFill([
                'name' => 'Admin',
                'password' => Hash::make($password),
                'role' => 'admin',
                'status' => 'active',
            ])->save();
        }
    }
}
