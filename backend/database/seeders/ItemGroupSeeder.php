<?php

namespace Database\Seeders;

use App\Models\ItemGroup;
use Illuminate\Database\Seeder;

class ItemGroupSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        ItemGroup::create(['name' => 'Elektronik & Gadget']);
        ItemGroup::create(['name' => 'Alat Tulis Kantor']);
        ItemGroup::create(['name' => 'Furniture & Interior']);
        ItemGroup::create(['name' => 'Bahan Baku Produksi']);
        ItemGroup::create(['name' => 'Jasa & Konsultasi']);
    }
}
