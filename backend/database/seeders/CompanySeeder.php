<?php

namespace Database\Seeders;

use App\Models\Company;
use Illuminate\Database\Seeder;

class CompanySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Company::create(['name' => 'PT. Elsoft Global Teknologi']);
        Company::create(['name' => 'CV. Jaya Mandiri Inventori']);
    }
}
