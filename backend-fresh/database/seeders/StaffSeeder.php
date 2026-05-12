<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class StaffSeeder extends Seeder
{
    public function run(): void
    {
        $barangays = [
            'Baloc', 'Buasao', 'Burgos', 'Cabugao', 'Casulucan',
            'Comitang', 'Concepcion', 'Dolores', 'General Luna', 'Hulo',
            'Mabini', 'Malasin', 'Malayantoc', 'Mambarao', 'Poblacion',
            'Malaya', 'Pulong Buli', 'Sagaba', 'San Agustin', 'San Fabian',
        ];

        $staff = [
            ['full_name' => 'Carlos Reyes',       'phone' => '09171000001'],
            ['full_name' => 'Maria Santos',        'phone' => '09171000002'],
            ['full_name' => 'Jose Dela Cruz',      'phone' => '09171000003'],
            ['full_name' => 'Ana Bautista',        'phone' => '09171000004'],
            ['full_name' => 'Ramon Garcia',        'phone' => '09171000005'],
            ['full_name' => 'Liza Mendoza',        'phone' => '09171000006'],
            ['full_name' => 'Eduardo Torres',      'phone' => '09171000007'],
            ['full_name' => 'Cristina Villanueva', 'phone' => '09171000008'],
            ['full_name' => 'Roberto Aquino',      'phone' => '09171000009'],
            ['full_name' => 'Maricel Flores',      'phone' => '09171000010'],
            ['full_name' => 'Antonio Ramos',       'phone' => '09171000011'],
            ['full_name' => 'Josephine Castro',    'phone' => '09171000012'],
            ['full_name' => 'Fernando Morales',    'phone' => '09171000013'],
            ['full_name' => 'Rosario Navarro',     'phone' => '09171000014'],
            ['full_name' => 'Miguel Pascual',      'phone' => '09171000015'],
            ['full_name' => 'Teresita Domingo',    'phone' => '09171000016'],
            ['full_name' => 'Ernesto Salazar',     'phone' => '09171000017'],
            ['full_name' => 'Gloria Aguilar',      'phone' => '09171000018'],
            ['full_name' => 'Danilo Espinosa',     'phone' => '09171000019'],
            ['full_name' => 'Natividad Cruz',      'phone' => '09171000020'],
        ];

        foreach ($staff as $i => $s) {
            $slug = strtolower(str_replace(' ', '.', $s['full_name']));
            User::firstOrCreate(
                ['email' => "{$slug}@mdrrmo.staff.ph"],
                [
                    'role'         => 'staff',
                    'full_name'    => $s['full_name'],
                    'password'     => Hash::make('Staff@12345'),
                    'phone_number' => $s['phone'],
                    'address'      => 'Santo Domingo, Nueva Ecija',
                    'barangay'     => $barangays[$i],
                    'is_active'    => true,
                ]
            );
        }
    }
}
