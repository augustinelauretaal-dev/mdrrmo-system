<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@mdrrmo.gov.ph'],
            [
                'role' => 'admin',
                'full_name' => 'MDRRMO Administrator',
                'password' => Hash::make('Admin@12345'),
                'phone_number' => '09001234567',
                'address' => 'Municipal Hall, Poblacion',
                'barangay' => 'Poblacion',
                'is_active' => true,
            ]
        );

        // Demo citizen
        User::firstOrCreate(
            ['email' => 'citizen@example.com'],
            [
                'role' => 'user',
                'full_name' => 'Juan dela Cruz',
                'password' => Hash::make('Citizen@12345'),
                'phone_number' => '09009876543',
                'address' => '123 Rizal Street',
                'barangay' => 'Poblacion',
                'is_active' => true,
                'location_sharing_enabled' => true,
                'latitude' => 15.4106,
                'longitude' => 120.9881,
            ]
        );
    }
}
