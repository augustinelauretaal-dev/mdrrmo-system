<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class HighlightSeeder extends Seeder
{
    public function run(): void
    {
        // Get admin user id for created_by
        $adminId = DB::table('users')->where('role', 'admin')->value('id');

        $now = now();

        $items = [
            // ── FEATURED HIGHLIGHT ──────────────────────────────────────────
            [
                'title'        => 'MDRRMO Launches Digital Rescue & Tracking System',
                'category'     => 'highlight',
                'description'  => 'The Municipal Disaster Risk Reduction and Management Office of Santo Domingo, Nueva Ecija officially launches its new digital platform for real-time rescue coordination and citizen safety monitoring.',
                'content'      => 'The MDRRMO Digital Platform represents a major leap forward in disaster response technology for Santo Domingo. Citizens can now send SOS alerts with GPS coordinates directly to the operations center, enabling faster dispatch of rescue teams. The system also features live map tracking, evacuation center management, and automated community notifications.',
                'icon'         => 'zap',
                'color'        => '#2563EB',
                'is_active'    => true,
                'is_featured'  => true,
                'sort_order'   => 0,
                'published_at' => $now->copy()->subDays(1),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(1),
                'updated_at'   => $now->copy()->subDays(1),
            ],

            // ── NEWS ────────────────────────────────────────────────────────
            [
                'title'        => 'Flood Preparedness Drill Conducted in Barangay Cama Juan',
                'category'     => 'news',
                'description'  => 'MDRRMO conducted a comprehensive flood preparedness drill involving over 200 residents of Barangay Cama Juan, one of the most flood-prone areas in Santo Domingo.',
                'content'      => 'The drill simulated a Category 2 flood scenario and tested evacuation routes, emergency communication systems, and the deployment of rescue boats. Residents were briefed on proper evacuation procedures and the use of the new MDRRMO digital alert system.',
                'icon'         => 'shield',
                'color'        => '#0369A1',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 1,
                'published_at' => $now->copy()->subDays(3),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(3),
                'updated_at'   => $now->copy()->subDays(3),
            ],
            [
                'title'        => 'Pre-Disaster Risk Assessment Completed for All 24 Barangays',
                'category'     => 'news',
                'description'  => 'MDRRMO has successfully completed the annual pre-disaster risk assessment covering all 24 barangays of Santo Domingo, identifying key vulnerabilities and updating hazard maps.',
                'content'      => 'The assessment identified 8 barangays at high risk for flooding, 5 at risk for landslides, and updated the municipal hazard map accordingly. Evacuation routes and assembly points have been reviewed and updated based on the findings.',
                'icon'         => 'flag',
                'color'        => '#059669',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 2,
                'published_at' => $now->copy()->subDays(7),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(7),
                'updated_at'   => $now->copy()->subDays(7),
            ],
            [
                'title'        => 'New Rescue Boat and Equipment Acquired for Flood Response',
                'category'     => 'news',
                'description'  => 'The municipality has procured two additional rescue boats and life-saving equipment to strengthen MDRRMO\'s flood response capability ahead of the rainy season.',
                'content'      => 'The new equipment includes two aluminum rescue boats with outboard motors, 50 life vests, water rescue ropes, and first aid kits. These will be pre-positioned at strategic locations during flood season.',
                'icon'         => 'award',
                'color'        => '#7C3AED',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 3,
                'published_at' => $now->copy()->subDays(10),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(10),
                'updated_at'   => $now->copy()->subDays(10),
            ],

            // ── EVENTS ──────────────────────────────────────────────────────
            [
                'title'        => 'Community First Aid Training — Open to All Residents',
                'category'     => 'event',
                'description'  => 'MDRRMO invites all Santo Domingo residents to a free Basic First Aid and Life Support training. Learn essential skills that could save a life during emergencies.',
                'content'      => 'The training will cover CPR, wound management, fracture immobilization, and basic triage. Certificates will be issued to all participants who complete the full 8-hour program. Registration is free — contact the MDRRMO office or register through the digital platform.',
                'icon'         => 'heart',
                'color'        => '#DC2626',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 4,
                'published_at' => $now->copy()->subDays(2),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(2),
                'updated_at'   => $now->copy()->subDays(2),
            ],
            [
                'title'        => 'Barangay Disaster Risk Reduction Committee Assembly',
                'category'     => 'event',
                'description'  => 'All Barangay DRRM Coordinators are invited to the quarterly assembly to review disaster response protocols, update contact trees, and coordinate pre-positioning of relief goods.',
                'content'      => 'Agenda includes: review of Q1 incident reports, update of barangay hazard maps, coordination of early warning system tests, and distribution of new communication equipment to barangay response teams.',
                'icon'         => 'users',
                'color'        => '#D97706',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 5,
                'published_at' => $now->copy()->subDays(5),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(5),
                'updated_at'   => $now->copy()->subDays(5),
            ],

            // ── HIGHLIGHTS ──────────────────────────────────────────────────
            [
                'title'        => 'MDRRMO Responds to 47 Rescue Calls in 2025 Flood Season',
                'category'     => 'highlight',
                'description'  => 'During the 2025 flood season, MDRRMO rescue teams successfully responded to 47 emergency calls, evacuating over 1,200 residents from flood-affected areas across 9 barangays.',
                'content'      => 'All 47 rescue operations were completed without loss of life. The average response time was under 8 minutes from alert to deployment, a significant improvement from the previous year\'s 15-minute average.',
                'icon'         => 'check-circle',
                'color'        => '#059669',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 6,
                'published_at' => $now->copy()->subDays(14),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(14),
                'updated_at'   => $now->copy()->subDays(14),
            ],
            [
                'title'        => '500+ Citizens Now Registered on the MDRRMO Digital Platform',
                'category'     => 'highlight',
                'description'  => 'The MDRRMO Digital Platform has reached a milestone of 500 registered citizens, enabling faster emergency response and broader community coverage across Santo Domingo.',
                'content'      => 'Registered citizens can send SOS alerts with real-time GPS location, receive emergency notifications, and access evacuation center information directly from their mobile devices.',
                'icon'         => 'users',
                'color'        => '#2563EB',
                'is_active'    => true,
                'is_featured'  => false,
                'sort_order'   => 7,
                'published_at' => $now->copy()->subDays(20),
                'created_by'   => $adminId,
                'created_at'   => $now->copy()->subDays(20),
                'updated_at'   => $now->copy()->subDays(20),
            ],
        ];

        DB::table('highlights')->insert($items);

        $this->command->info('✅ Highlights seeded: ' . count($items) . ' items (1 featured, 3 news, 2 events, 2 highlights)');
    }
}
