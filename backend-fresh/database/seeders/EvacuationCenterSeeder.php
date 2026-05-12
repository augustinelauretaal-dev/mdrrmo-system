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
                'name' => 'Santo Domingo Municipal Hall',
                'address' => 'Poblacion, Santo Domingo, Nueva Ecija',
                'latitude' => 15.596392,
                'longitude' => 120.877410,
                'capacity' => 500,
                'current_occupancy' => 0,
                'contact_person' => 'MDRRMO Administrator',
                'contact_number' => '09001112222',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity', 'medical_station']),
            ],
            [
                'name' => 'Santo Domingo Central School',
                'address' => 'Poblacion, Santo Domingo, Nueva Ecija',
                'latitude' => 15.597800,
                'longitude' => 120.876500,
                'capacity' => 600,
                'current_occupancy' => 0,
                'contact_person' => 'Principal Maria Santos',
                'contact_number' => '09003334444',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity', 'kitchen']),
            ],
            [
                'name' => 'Municipal Covered Court',
                'address' => 'Poblacion, Santo Domingo, Nueva Ecija',
                'latitude' => 15.595500,
                'longitude' => 120.878200,
                'capacity' => 400,
                'current_occupancy' => 0,
                'contact_person' => 'Engr. Pedro Reyes',
                'contact_number' => '09005556666',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water', 'electricity']),
            ],
            [
                'name' => 'San Juan Barangay Hall',
                'address' => 'San Juan, Santo Domingo, Nueva Ecija',
                'latitude' => 15.603000,
                'longitude' => 120.882000,
                'capacity' => 200,
                'current_occupancy' => 0,
                'contact_person' => 'Brgy. Captain Jose Garcia',
                'contact_number' => '09007778888',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water']),
            ],
            [
                'name' => 'Calaocan Barangay Hall',
                'address' => 'Calaocan, Santo Domingo, Nueva Ecija',
                'latitude' => 15.588000,
                'longitude' => 120.871000,
                'capacity' => 150,
                'current_occupancy' => 0,
                'contact_person' => 'Brgy. Captain Ana Cruz',
                'contact_number' => '09009990000',
                'status' => 'open',
                'facilities' => json_encode(['restrooms', 'water']),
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
