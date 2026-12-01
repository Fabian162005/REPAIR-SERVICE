<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCategoriaProductoRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [

            'nombre' => [
                'required',
                'string',
                'max:255',
                Rule::unique('categoria_productos', 'nombre')
                    ->where('tipo_rubro', $this->input('tipo_rubro'))
                    ->ignore($this->route('categoriaProducto')?->id),
            ],

            'tipo_rubro' => ['required', 'in:TECNOLOGIA,VEHICULAR'],

            'activo' => ['sometimes', 'boolean'],

        ];
    }

    public function messages()
    {
        return [
            'nombre.required' => 'El nombre de la categoría es obligatorio.',
            'nombre.unique'   => 'Ya existe una categoría con ese nombre en este rubro.',
            'tipo_rubro.required' => 'Selecciona el rubro.',
            'tipo_rubro.in'       => 'El rubro debe ser Tecnología o Vehicular.',
        ];
    }
}