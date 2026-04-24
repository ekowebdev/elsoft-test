<?php

namespace App\Http\Requests\Transaction;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransactionRequest extends FormRequest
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
            'account_id'       => 'required|exists:accounts,uuid',
            'status'           => 'required|in:in,out',
            'transaction_code' => 'nullable|string|max:50',
            'transaction_date' => 'required|date',
            'note'             => 'nullable|string',
            'items'            => 'required|array|min:1',
            'items.*.item_id'  => [
                'required',
                \Illuminate\Validation\Rule::exists('items', 'uuid')->where('is_active', true)
            ],
            'items.*.unit_id'  => 'required|exists:item_units,uuid',
            'items.*.quantity' => 'required|numeric|min:0',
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
            'account_id.required'       => 'Akun tujuan wajib dipilih.',
            'account_id.exists'         => 'Akun yang dipilih tidak valid.',
            'status.required'           => 'Status transaksi (In/Out) wajib dipilih.',
            'status.in'                 => 'Status transaksi tidak valid.',
            'transaction_date.required' => 'Tanggal transaksi wajib diisi.',
            'transaction_date.date'     => 'Format tanggal tidak valid.',
            'items.required'            => 'Minimal harus ada satu barang dalam transaksi.',
            'items.min'                 => 'Minimal harus ada satu barang dalam transaksi.',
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
