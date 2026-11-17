<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [

            'document_type_id' => [
                'required',
                Rule::exists('document_types', 'id')->where('active', true),
            ],

            'observations' => 'nullable|string|max:1000',

        ];
    }

    public function messages(): array
    {
        return [
            'document_type_id.required' => 'Seleccione o tipo de documento.',
            'document_type_id.exists' => 'O tipo de documento seleccionado não está disponível.',
        ];
    }
}