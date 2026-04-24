<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            CompanySeeder::class,
            ItemGroupSeeder::class,
            ItemUnitSeeder::class,
            AccountSeeder::class,
            UserSeeder::class,
            ItemSeeder::class,
        ]);
    }
}
