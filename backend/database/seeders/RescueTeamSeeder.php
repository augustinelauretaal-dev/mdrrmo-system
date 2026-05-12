<?php

namespace Database\Seeders;

use App\Models\RescueTeam;
use Illuminate\Database\Seeder;

class RescueTeamSeeder extends Seeder
{
    public function run(): void
    {
        $teams = [
            [
                'team_name' => 'MDRRMO Alpha Team',
                'team_type' => 'search_rescue',
                'contact_person' => 'Juan dela Cruz',
                'contact_number' => '09001112222',
                'status' => 'available',
                'member_count' => 8,
            ],
            [
                'team_name' => 'BFP Fire Response Team',
                'team_type' => 'fire',
                'contact_person' => 'Maria Santos',
                'contact_number' => '09003334444',
                'status' => 'available',
                'member_count' => 6,
            ],
            [
                'team_name' => 'Rural Health Medical Team',
                'team_type' => 'medical',
                'contact_person' => 'Dr. Jose Reyes',
                'contact_number' => '09005556666',
                'status' => 'available',
                'member_count' => 5,
            ],
            [
                'team_name' => 'PNP Rapid Response Unit',
                'team_type' => 'police',
                'contact_person' => 'SPO1 Pedro Garcia',
                'contact_number' => '09007778888',
                'status' => 'available',
                'member_count' => 10,
            ],
        ];

        foreach ($teams as $team) {
            RescueTeam::firstOrCreate(
                ['team_name' => $team['team_name']],
                $team
            );
        }
    }
}
