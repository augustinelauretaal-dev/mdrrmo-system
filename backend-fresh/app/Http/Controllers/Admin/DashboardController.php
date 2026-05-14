<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\RescueRequest;
use App\Models\EvacuationCenter;
use App\Models\RescueTeam;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = Cache::remember('dashboard_stats', 60, function () {
            return [
                'total_citizens' => User::citizens()->count(),
                'total_requests' => RescueRequest::count(),
                'active_rescue_requests' => RescueRequest::active()->count(),
                'online_users' => User::citizens()
                    ->where('last_location_update', '>=', now()->subMinutes(5))
                    ->count(),
                'evacuation_centers' => EvacuationCenter::count(),
                'rescue_teams' => RescueTeam::count(),
                'pending_requests' => RescueRequest::pending()->count(),
                'completed_today' => RescueRequest::where('status', 'completed')
                    ->whereDate('completed_at', today())
                    ->count(),
                'available_teams' => RescueTeam::available()->count(),
            ];
        });

        return response()->json(['data' => $stats]);
    }

    public function publicStats(): JsonResponse
    {
        $stats = Cache::remember('public_stats', 60, function () {
            return [
                'barangays'          => 24,
                'citizens'           => User::where('role', 'user')->where('is_active', true)->count(),
                'rescue_teams'       => RescueTeam::count(),
                'evacuation_centers' => EvacuationCenter::count(),
            ];
        });

        return response()->json(['data' => $stats]);
    }
}
