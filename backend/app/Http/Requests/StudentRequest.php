<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $student = $this->route('student');
        $userId = $student?->user_id;

        return [

            /*
            |--------------------------------------------------------------------------
            | Dados do Utilizador
            |--------------------------------------------------------------------------
            */

            'name' => [
                'required',
                'string',
                'max:150',
                'regex:/^[\p{L}\s\'-]+$/u',
            ],

            'email' => [
                'required',
                'email:rfc',
                Rule::unique('users', 'email')
                    ->ignore($userId),
            ],

            'bi' => [
                'required',
                'string',
                'regex:/^[0-9]{9}[A-Z]{2}[0-9]{3}$/',
                Rule::unique('users', 'bi')
                    ->ignore($userId),
            ],

            'phone' => [
                'required',
                'string',
                'regex:/^[0-9]{9}$/',
            ],

            'birth_date' => [
                'required',
                'date',
                'before_or_equal:' . now()
                    ->subYears(18)
                    ->format('Y-m-d'),
                'after_or_equal:' . now()
                    ->subYears(80)
                    ->format('Y-m-d'),
            ],

            'gender' => [
                'required',
                'in:Masculino,Feminino',
            ],

            'status' => [
                'required',
                'in:Activo,Inactivo',
            ],

            /*
            |--------------------------------------------------------------------------
            | Dados Académicos
            |--------------------------------------------------------------------------
            */

            'student_number' => [
                'nullable',
            ],

            'course_id' => [
                'required',
                'exists:courses,id',
            ],
        ];
    }

    /**
     * Normaliza o BI (maiúsculas, sem espaços) e o telefone (só dígitos)
     * antes da validação.
     */
    protected function prepareForValidation(): void
    {
        $data = [];

        if ($this->has('bi')) {
            $data['bi'] = strtoupper(preg_replace('/\s+/', '', (string) $this->input('bi')));
        }

        if ($this->has('phone')) {
            $data['phone'] = preg_replace('/\D+/', '', (string) $this->input('phone'));
        }

        $this->merge($data);
    }

    public function messages(): array
    {
        return [

            'bi.regex' =>
                'O número do BI deve ter 9 números, 2 letras e 3 números (ex.: 001122334LA045).',

            'phone.regex' =>
                'O telefone deve ter exactamente 9 dígitos.',

            'name.required' =>
                'O nome é obrigatório.',

            'name.regex' =>
                'O nome contém caracteres inválidos.',

            'email.required' =>
                'O email é obrigatório.',

            'email.email' =>
                'O email introduzido não é válido.',

            'email.unique' =>
                'Este email já está registado no sistema.',

            'bi.required' =>
                'O BI é obrigatório.',

            'bi.unique' =>
                'Este BI já está registado no sistema.',

            'phone.required' =>
                'O número de telefone é obrigatório.',

            'birth_date.required' =>
                'A data de nascimento é obrigatória.',

            'birth_date.date' =>
                'A data de nascimento introduzida não é válida.',

            'birth_date.before_or_equal' =>
                'A pessoa deve ter pelo menos 18 anos.',

            'birth_date.after_or_equal' =>
                'A pessoa não pode ter mais de 80 anos.',

            'gender.required' =>
                'O sexo é obrigatório.',

            'gender.in' =>
                'O sexo seleccionado não é válido.',

            'status.required' =>
                'O estado é obrigatório.',

            'status.in' =>
                'O estado seleccionado não é válido.',

            'course_id.required' =>
                'O curso é obrigatório.',

            'course_id.exists' =>
                'O curso seleccionado é inválido.',
        ];
    }
}
