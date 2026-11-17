<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDocumentTypeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Introduza o nome do documento.',
            'code.required' => 'Introduza o código do documento.',
            'code.unique' => 'Já existe um tipo de documento com este código.',
            'price.required' => 'Introduza o preço.',
            'price.numeric' => 'O preço deve ser numérico.',
            'price.min' => 'O preço não pode ser negativo.',
            'processing_days.required' => 'Introduza o prazo de emissão.',
            'processing_days.integer' => 'O prazo deve ser um número inteiro.',
            'processing_days.min' => 'O prazo deve ser de pelo menos um dia.',
        ];
    }

    public function rules(): array
    {
        return [

            'name' => 'required|string|max:255',

            'code' => 'required|string|max:50|unique:document_types,code',

            'price' => 'required|numeric|min:0',

            'processing_days' => 'required|integer|min:1',

            'description' => 'nullable|string',

            'active' => 'boolean',

        ];
    }
}