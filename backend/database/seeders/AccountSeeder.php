<?php

namespace Database\Seeders;

use App\Models\Account;
use Illuminate\Database\Seeder;

class AccountSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $accounts = [
            ['code' => '111-01', 'name' => 'Kas Besar'],
            ['code' => '111-02', 'name' => 'Kas Kecil (Petty Cash)'],
            ['code' => '112-01', 'name' => 'Bank BCA - 123456789'],
            ['code' => '112-02', 'name' => 'Bank Mandiri - 987654321'],
            ['code' => '411-01', 'name' => 'Pendapatan Penjualan'],
            ['code' => '511-01', 'name' => 'Harga Pokok Penjualan'],
            ['code' => '811-01', 'name' => 'Biaya Operasional'],
        ];

        foreach ($accounts as $account) {
            Account::create($account);
        }
    }
}
