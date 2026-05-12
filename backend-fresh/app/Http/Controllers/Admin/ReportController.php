<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RescueRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function rescueAnalytics(): JsonResponse
    {
        $data = RescueRequest::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('COUNT(*) as requests'),
            DB::raw('SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed')
        )
        ->whereYear('created_at', now()->year)
        ->groupBy('month')
        ->orderBy('month')
        ->get();

        return response()->json(['data' => $data]);
    }

    public function dailyEmergencies(): JsonResponse
    {
        $data = RescueRequest::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('COUNT(*) as count')
        )
        ->whereBetween('created_at', [now()->subDays(7), now()])
        ->groupBy('date')
        ->orderBy('date')
        ->get();

        return response()->json(['data' => $data]);
    }

    public function userRegistrations(): JsonResponse
    {
        $data = User::citizens()
            ->select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('COUNT(*) as count')
            )
            ->whereYear('created_at', now()->year)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return response()->json(['data' => $data]);
    }

    public function rescuePerTeam(): JsonResponse
    {
        $data = \App\Models\RescueTeam::leftJoin('rescue_requests', 'rescue_teams.id', '=', 'rescue_requests.assigned_team_id')
            ->select(
                'rescue_teams.team_name',
                'rescue_teams.team_type',
                DB::raw('COUNT(rescue_requests.id) as total'),
                DB::raw('SUM(CASE WHEN rescue_requests.status = "completed" THEN 1 ELSE 0 END) as completed'),
                DB::raw('SUM(CASE WHEN rescue_requests.status = "cancelled" THEN 1 ELSE 0 END) as cancelled')
            )
            ->groupBy('rescue_teams.id', 'rescue_teams.team_name', 'rescue_teams.team_type')
            ->orderByDesc('total')
            ->get();

        return response()->json(['data' => $data]);
    }
}
