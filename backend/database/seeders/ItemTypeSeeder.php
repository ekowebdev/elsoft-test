<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\ItemType;
use Illuminate\Database\Seeder;

class ItemTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $companies = Company::all();

        foreach ($companies as $company) {
            $types = [
                ['name' => 'Inventory'],
                ['name' => 'Non-Inventory'],
                ['name' => 'Service'],
            ];

            foreach ($types as $type) {
                ItemType::create([
                    'company_id' => $company->id,
                    'name' => $type['name'],
                    'is_active' => true,
                ]);
            }
        }
    }
}
