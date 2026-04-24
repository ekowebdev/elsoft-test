<?php

namespace App\Http\Requests\Transaction;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTransactionRequest extends FormRequest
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
            'account_id'       => 'nullable|exists:accounts,uuid',
            'status'           => 'nullable|in:in,out',
            'transaction_code' => 'nullable|string|max:50',
            'transaction_date' => 'nullable|date',
            'note'             => 'nullable|string',
            'items'            => 'nullable|array|min:1',
            'items.*.item_id'  => [
                'required_with:items',
                \Illuminate\Validation\Rule::exists('items', 'uuid')->where('is_active', true)
            ],
            'items.*.unit_id'  => 'required_with:items|exists:item_units,uuid',
            'items.*.quantity' => 'required_with:items|numeric|min:0',
            'items.*.note'     => 'nullable|string',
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
            'account_id.exists'         => 'Akun yang dipilih tidak valid.',
            'status.in'                 => 'Status transaksi tidak valid.',
            'transaction_date.date'     => 'Format tanggal tidak valid.',
            'items.min'                 => 'Daftar barang tidak boleh kosong jika ingin diperbarui.',
            'items.*.item_id.required'  => 'Produk wajib dipilih.',
            'items.*.item_id.exists'    => 'Produk tidak valid atau sedang dinonaktifkan.',
            'items.*.unit_id.required'  => 'Satuan wajib dipilih.',
            'items.*.unit_id.exists'    => 'Satuan tidak valid.',
            'items.*.quantity.required' => 'Jumlah wajib diisi.',
            'items.*.quantity.numeric'  => 'Jumlah harus berupa angka.',
            'items.*.quantity.min'      => 'Jumlah minimal adalah 0.',
        ];
    }
}
