<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Item;
use App\Models\ItemGroup;
use Illuminate\Database\Seeder;

class ItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $company = Company::where('name', 'PT. Elsoft Global Teknologi')->first();
        $elektronik = ItemGroup::where('name', 'Elektronik & Gadget')->first();
        $furniture = ItemGroup::where('name', 'Furniture & Interior')->first();

        if ($company) {
            // Elektronik
            Item::create([
                'company_id'    => $company->id,
                'item_group_id' => $elektronik->id,
                'code'          => 'LAP-MBP-14',
                'title'         => 'MacBook Pro 14 M3 Chip 16GB/512GB',
                'is_active'     => true,
                'balance'       => 10,
            ]);

            Item::create([
                'company_id'    => $company->id,
                'item_group_id' => $elektronik->id,
                'code'          => 'PHN-IPH-15',
                'title'         => 'iPhone 15 Pro Max 256GB Titanium',
                'is_active'     => true,
                'balance'       => 25,
            ]);

            // Furniture
            Item::create([
                'company_id'    => $company->id,
                'item_group_id' => $furniture->id,
                'code'          => 'FUR-CHR-ERG',
                'title'         => 'Ergonomic Office Chair - Model X',
                'is_active'     => true,
                'balance'       => 15,
            ]);
        }
    }
}
