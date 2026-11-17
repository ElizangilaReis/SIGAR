<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Administrador inicial. Os dados podem ser alterados no ficheiro .env
     * (SIGAR_ADMIN_EMAIL e SIGAR_ADMIN_PASSWORD) antes de executar os seeders.
     */
    public function run(): void
    {
        $email = env('SIGAR_ADMIN_EMAIL', 'admin@sigar.ao');

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Administrador do Sistema',
                'email' => $email,
                'password' => Hash::make(env('SIGAR_ADMIN_PASSWORD', 'Admin@2026')),
                'role' => 'admin',
                'bi' => '000000000LA000',
                'phone' => '900000000',
                'birth_date' => '1990-01-01',
                'gender' => 'Feminino',
                'status' => 'Activo',
            ]
        );
    }
}
