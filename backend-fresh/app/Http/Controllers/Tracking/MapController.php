<?php

namespace App\Http\Controllers\Tracking;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\RescueRequest;
use App\Models\RescueTeam;
use App\Models\EvacuationCenter;
use Illuminate\Http\JsonResponse;

class MapController extends Controller
{
    public function live(): JsonResponse
    {
        $citizens = User::citizens()
            ->active()
            ->where('location_sharing_enabled', true)
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('id', 'full_name', 'latitude', 'longitude', 'barangay', 'last_location_update')
            ->get();

        $rescueRequests = RescueRequest::active()
            ->select('id', 'latitude', 'longitude', 'emergency_type', 'status', 'created_at')
            ->get();

        $teams = RescueTeam::select('id', 'team_name', 'latitude', 'longitude', 'status')
            ->get();

        $evacuationCenters = EvacuationCenter::select(
            'id', 'name', 'latitude', 'longitude', 'status', 'current_occupancy', 'capacity'
        )->get();

        return response()->json([
            'data' => [
                'citizens' => $citizens,
                'rescue_requests' => $rescueRequests,
                'teams' => $teams,
                'evacuation_centers' => $evacuationCenters,
            ],
        ]);
    }

    public function evacuationCenters(): JsonResponse
    {
        $centers = EvacuationCenter::where('status', '!=', 'closed')->get();
        return response()->json(['data' => $centers]);
    }
}
