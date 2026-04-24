<?php

namespace App\Http\Requests\Item;

use Illuminate\Foundation\Http\FormRequest;

class StoreItemRequest extends FormRequest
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
            'item_group_id' => 'required|exists:item_groups,uuid',
            'item_type_id'  => 'required|exists:item_types,uuid',
            'item_unit_id'  => 'required|exists:item_units,uuid',
            'item_account_id' => 'required|exists:accounts,uuid',
            'code'          => 'nullable|string|max:50',
            'title'         => 'required|string|max:255',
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
            'item_group_id.required'   => 'Golongan barang wajib dipilih.',
            'item_group_id.exists'     => 'Golongan barang yang dipilih tidak valid.',
            'item_type_id.required'    => 'Tipe barang wajib dipilih.',
            'item_type_id.exists'      => 'Tipe barang yang dipilih tidak valid.',
            'item_unit_id.required'    => 'Satuan barang wajib dipilih.',
            'item_unit_id.exists'      => 'Satuan barang yang dipilih tidak valid.',
            'item_account_id.required' => 'Akun grup wajib dipilih.',
            'item_account_id.exists'   => 'Akun grup yang dipilih tidak valid.',
            'title.required'           => 'Nama barang tidak boleh kosong.',
            'title.max'                => 'Nama barang maksimal 255 karakter.',
            'code.max'                 => 'Kode barang maksimal 50 karakter.',
        ];
    }
}
