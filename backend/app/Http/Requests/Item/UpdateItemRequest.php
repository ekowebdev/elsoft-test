<?php

namespace App\Http\Requests\Item;

use Illuminate\Foundation\Http\FormRequest;

class UpdateItemRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'company_id'    => 'sometimes|required|exists:companies,uuid',
            'item_group_id' => 'sometimes|required|exists:item_groups,uuid',
            'item_type_id'  => 'sometimes|required|exists:item_types,uuid',
            'item_unit_id'  => 'sometimes|required|exists:item_units,uuid',
            'item_account_id' => 'sometimes|required|exists:accounts,uuid',
            'code'          => 'sometimes|required|string|max:50',
            'title'         => 'sometimes|required|string|max:255',
            'is_active'     => 'boolean',
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array
     */
    public function messages(): array
    {
        return [
            'item_group_id.exists'     => 'Golongan barang yang dipilih tidak valid.',
            'item_type_id.exists'      => 'Tipe barang yang dipilih tidak valid.',
            'item_unit_id.exists'      => 'Satuan barang yang dipilih tidak valid.',
            'item_account_id.exists'   => 'Akun grup yang dipilih tidak valid.',
            'title.required'           => 'Nama barang tidak boleh kosong.',
            'title.max'                => 'Nama barang maksimal 255 karakter.',
            'code.required'            => 'Kode barang tidak boleh kosong.',
            'code.max'                 => 'Kode barang maksimal 50 karakter.',
        ];
    }
}
