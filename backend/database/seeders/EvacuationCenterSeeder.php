<?php

namespace Database\Seeders;

use App\Models\EvacuationCenter;
use Illuminate\Database\Seeder;

class EvacuationCenterSeeder extends Seeder
{
    public function run(): void
    {
        $centers = [
            [
                'name' => 'Santo Domingo Central School',
                'address' => 'Poblacion, Santo Domingo, Nueva Ecija',
                'latitude' => 15.4106,
                'longitude' => 120.9881,
                'capacity' => 500,
                'current_occupancy' => 0,
                'contact_person' => 'Principal Maria Santos',
                'contact_number' => '09001112222',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity', 'medical_station']),
            ],
            [
                'name' => 'Municipal Covered Court',
                'address' => 'Poblacion, Santo Domingo, Nueva Ecija',
                'latitude' => 15.4120,
                'longitude' => 120.9895,
                'capacity' => 300,
                'current_occupancy' => 0,
                'contact_person' => 'Engr. Pedro Reyes',
                'contact_number' => '09003334444',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity']),
            ],
            [
                'name' => 'Barangay Hall Pulo',
                'address' => 'Pulo, Santo Domingo, Nueva Ecija',
                'latitude' => 15.4090,
                'longitude' => 120.9860,
                'capacity' => 150,
                'current_occupancy' => 0,
                'contact_person' => 'Brgy. Captain Jose Garcia',
                'contact_number' => '09005556666',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water']),
            ],
            [
                'name' => 'San Juan Elementary School',
                'address' => 'San Juan, Santo Domingo, Nueva Ecija',
                'latitude' => 15.4150,
                'longitude' => 120.9920,
                'capacity' => 200,
                'current_occupancy' => 0,
                'contact_person' => 'Principal Ana Cruz',
                'contact_number' => '09007778888',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity', 'kitchen']),
            ],
        ];

        foreach ($centers as $center) {
            EvacuationCenter::firstOrCreate(
                ['name' => $center['name']],
                $center
            );
        }
    }
}
