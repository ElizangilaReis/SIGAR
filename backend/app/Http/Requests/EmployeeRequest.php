<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $employee = $this->route('employee');

        return [

            'name' => [
                'required',
                'string',
                'max:150',
                'regex:/^[\pL\s]+$/u'
            ],

            'email' => [
                'required',
                'email:rfc',
                Rule::unique('users', 'email')
                    ->ignore($employee?->user_id)
            ],

            'bi' => [
                'required',
                'string',
                'max:20',
                Rule::unique('users', 'bi')
                    ->ignore($employee?->user_id)
            ],

            'phone' => [
                'required',
                'string',
                'regex:/^[0-9]+$/',
                'min:9',
                'max:15'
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
                Rule::in(['Masculino', 'Feminino'])
            ],

            'status' => [
                'required',
                'in:Activo,Inactivo'
            ],

            'employee_number' => [
                'nullable',
                'string'
            ],

            'department_id' => [
                'required',
                'exists:departments,id'
            ],

            'position_id' => [
                'required',
                'exists:positions,id'
            ],
        ];
    }

    public function messages(): array
    {
        return [

            'name.required' => 'O nome é obrigatório.',
            'name.regex' => 'O nome deve conter apenas letras e espaços.',

            'email.required' => 'O e-mail é obrigatório.',
            'email.email' => 'Introduza um endereço de e-mail válido.',
            'email.unique' => 'Este e-mail já está registado.',

            'bi.required' => 'O BI é obrigatório.',
            'bi.unique' => 'Este BI já está registado.',

            'phone.required' => 'O telefone é obrigatório.',
            'phone.regex' => 'O telefone deve conter apenas números.',
            'phone.min' => 'O telefone deve ter pelo menos 9 dígitos.',
            'phone.max' => 'O telefone não pode ter mais de 15 dígitos.',

            'birth_date.required' => 'A data de nascimento é obrigatória.',
            'birth_date.date' => 'Introduza uma data de nascimento válida.',
            'birth_date.before_or_equal' =>
                'A pessoa deve ter pelo menos 18 anos.',

            'birth_date.after_or_equal' =>
                'A pessoa não pode ter mais de 80 anos.',

            'gender.required' => 'O género é obrigatório.',
            'gender.in' => 'Seleccione um género válido.',

            'status.required' => 'O estado é obrigatório.',
            'status.in' => 'O estado deve ser Activo ou Inactivo.',

            'department_id.required' => 'O departamento é obrigatório.',
            'department_id.exists' => 'O departamento seleccionado não existe.',

            'position_id.required' => 'A função é obrigatória.',
            'position_id.exists' => 'A função seleccionada não existe.',
        ];
    }
}
