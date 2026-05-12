<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class CitizenSeeder extends Seeder
{
    public function run(): void
    {
        $barangays = [
            'Baloc', 'Buasao', 'Burgos', 'Cabugao', 'Casulucan',
            'Comitang', 'Concepcion', 'Dolores', 'General Luna', 'Hulo',
            'Mabini', 'Malasin', 'Malayantoc', 'Mambarao', 'Poblacion',
            'Malaya', 'Pulong Buli', 'Sagaba', 'San Agustin', 'San Fabian',
            'San Francisco', 'San Pascual', 'Santa Rita', 'Santo Rosario',
        ];

        $citizens = [
            ['full_name' => 'Maria Clara Santos',      'phone' => '09181000001'],
            ['full_name' => 'Pedro Reyes Gomez',        'phone' => '09181000002'],
            ['full_name' => 'Luisa Fernandez Cruz',     'phone' => '09181000003'],
            ['full_name' => 'Ricardo Bautista Jr.',     'phone' => '09181000004'],
            ['full_name' => 'Elena Villanueva Ramos',   'phone' => '09181000005'],
            ['full_name' => 'Antonio Dela Rosa',        'phone' => '09181000006'],
            ['full_name' => 'Carmelita Aquino Lim',     'phone' => '09181000007'],
            ['full_name' => 'Benjamin Torres Sy',       'phone' => '09181000008'],
            ['full_name' => 'Rosalinda Morales',        'phone' => '09181000009'],
            ['full_name' => 'Francisco Navarro Tan',    'phone' => '09181000010'],
            ['full_name' => 'Teresita Espinosa',        'phone' => '09181000011'],
            ['full_name' => 'Ernesto Salcedo Uy',       'phone' => '09181000012'],
            ['full_name' => 'Gloria Mendez Chua',       'phone' => '09181000013'],
            ['full_name' => 'Danilo Pascual Go',        'phone' => '09181000014'],
            ['full_name' => 'Natividad Aguilar',        'phone' => '09181000015'],
            ['full_name' => 'Rodrigo Castillo Lao',     'phone' => '09181000016'],
            ['full_name' => 'Felicidad Domingo',        'phone' => '09181000017'],
            ['full_name' => 'Marcelino Flores Ong',     'phone' => '09181000018'],
            ['full_name' => 'Concepcion Rivera',        'phone' => '09181000019'],
            ['full_name' => 'Alfredo Guerrero Dee',     'phone' => '09181000020'],
            ['full_name' => 'Remedios Padilla',         'phone' => '09181000021'],
            ['full_name' => 'Victorino Herrera',        'phone' => '09181000022'],
            ['full_name' => 'Milagros Soriano',         'phone' => '09181000023'],
            ['full_name' => 'Celestino Valdez',         'phone' => '09181000024'],
            ['full_name' => 'Adoracion Medina',         'phone' => '09181000025'],
            ['full_name' => 'Simplicio Ocampo',         'phone' => '09181000026'],
            ['full_name' => 'Purificacion Reyes',       'phone' => '09181000027'],
            ['full_name' => 'Herminio Lacson',          'phone' => '09181000028'],
            ['full_name' => 'Visitacion Macaraeg',      'phone' => '09181000029'],
            ['full_name' => 'Apolinario Buenaventura',  'phone' => '09181000030'],
        ];

        // Spread registrations across the last 12 months
        foreach ($citizens as $i => $c) {
            $slug = strtolower(str_replace([' ', '.'], ['.', ''], $c['full_name']));
            $email = "{$slug}@citizen.ph";

            // Distribute across months: 2-3 per month over 12 months
            $monthsAgo = (int) floor($i / 2.5);
            $daysOffset = rand(1, 25);
            $createdAt = Carbon::now()->subMonths($monthsAgo)->subDays($daysOffset);

            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'role'                      => 'user',
                    'full_name'                 => $c['full_name'],
                    'password'                  => Hash::make('Citizen@12345'),
                    'phone_number'              => $c['phone'],
                    'address'                   => 'Santo Domingo, Nueva Ecija',
                    'barangay'                  => $barangays[$i % count($barangays)],
                    'is_active'                 => true,
                    'location_sharing_enabled'  => (bool) rand(0, 1),
                ]
            );

            // Update created_at separately since firstOrCreate won't set it
            $user->timestamps = false;
            $user->created_at = $createdAt;
            $user->updated_at = $createdAt;
            $user->save();
            $user->timestamps = true;
        }
    }
}
