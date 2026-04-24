<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::create([
            'name'      => 'Admin User',
            'email'     => 'admin@test.com',
            'password'  => Hash::make('password'),
            'is_active' => true,
        ]);

        $company = Company::first();

        if ($company) {
            $user->companies()->attach($company->id, [
                'uuid'    => (string) Str::uuid(),
                'role_id' => 'admin'
            ]);
            
            $user->update(['current_company_id' => $company->id]);
        }
    }
}
