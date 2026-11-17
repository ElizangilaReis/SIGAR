<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Utilizadores de demonstração (dados fictícios).
 * A palavra-passe inicial de estudantes e funcionários é o número do BI,
 * tal como acontece nos registos criados pelo administrador.
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $course = Course::where('code', 'EI')->firstOrFail();
        $department = Department::where('code', 'SAC')->firstOrFail();
        $position = Position::where('code', 'TEC_ACAD')->firstOrFail();

        // Funcionário da Secretaria Académica
        $employeeUser = User::updateOrCreate(
            ['email' => 'funcionario@sigar.ao'],
            [
                'name' => 'Paulo Manuel Domingos',
                'password' => Hash::make('001122334LA045'),
                'role' => 'employee',
                'bi' => '001122334LA045',
                'phone' => '923000001',
                'birth_date' => '1988-03-14',
                'gender' => 'Masculino',
                'status' => 'Activo',
            ]
        );

        Employee::updateOrCreate(
            ['user_id' => $employeeUser->id],
            [
                'employee_number' => 'EMP202600001',
                'department_id' => $department->id,
                'position_id' => $position->id,
            ]
        );

        // Estudantes
        $students = [
            ['Ana Maria Fernandes', 'estudante@sigar.ao', '005566778LA041', 'EST202600001', 'Feminino', '2001-06-20'],
            ['João Pedro Neto', 'estudante2@sigar.ao', '009988776LA032', 'EST202600002', 'Masculino', '2000-11-02'],
        ];

        foreach ($students as [$name, $email, $bi, $number, $gender, $birth]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => Hash::make($bi),
                    'role' => 'student',
                    'bi' => $bi,
                    'phone' => '923000000',
                    'birth_date' => $birth,
                    'gender' => $gender,
                    'status' => 'Activo',
                ]
            );

            Student::updateOrCreate(
                ['user_id' => $user->id],
                ['student_number' => $number, 'course_id' => $course->id]
            );
        }
    }
}
