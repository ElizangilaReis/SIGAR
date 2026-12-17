<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SecondAdminSeeder extends Seeder
{
    /**
     * Segundo administrador, com um email real para receber as notificações.
     * Os dados vêm do ficheiro .env (SIGAR_ADMIN2_EMAIL e SIGAR_ADMIN2_PASSWORD),
     * para não ficarem gravados no código. Se não estiverem definidos, não faz nada.
     * O administrador por omissão (admin@sigar.ao) mantém-se.
     *
     * Criar sem apagar a base de dados:
     *   php artisan db:seed --class=SecondAdminSeeder
     */
    public function run(): void
    {
        $email = env('SIGAR_ADMIN2_EMAIL');
        $password = env('SIGAR_ADMIN2_PASSWORD');

        if (!$email || !$password) {
            return;
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => env('SIGAR_ADMIN2_NAME', 'Administradora do Sistema'),
                'email' => $email,
                'password' => Hash::make($password),
                'role' => 'admin',
                'bi' => '000000001LA000',
                'phone' => '900000001',
                'birth_date' => '1990-01-01',
                'gender' => 'Feminino',
                'status' => 'Activo',
            ]
        );
    }
}
