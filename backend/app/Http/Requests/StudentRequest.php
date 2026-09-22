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
                'max:20',
                Rule::unique('users', 'bi')
                    ->ignore($userId),
            ],

            'phone' => [
                'required',
                'string',
                'regex:/^[0-9]+$/',
                'min:9',
                'max:15',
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

    public function messages(): array
    {
        return [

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

            'phone.regex' =>
                'O telefone deve conter apenas números.',

            'phone.min' =>
                'O telefone deve ter pelo menos 9 dígitos.',

            'phone.max' =>
                'O telefone não pode ter mais de 15 dígitos.',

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
