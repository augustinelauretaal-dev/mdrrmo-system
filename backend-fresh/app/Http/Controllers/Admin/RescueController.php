<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RescueRequest;
use App\Models\RescueTeam;
use App\Models\UserAlert;
use App\Events\RescueAssigned;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RescueController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = RescueRequest::with(['user', 'assignedTeam'])
            ->orderBy('created_at', 'desc');

        if ($request->status) {
            $query->where('status', $request->status);
        }

        $requests = $query->paginate($request->per_page ?? 15);

        return response()->json($requests);
    }

    public function show(int $id): JsonResponse
    {
        $request = RescueRequest::with(['user', 'assignedTeam'])->findOrFail($id);
        return response()->json(['data' => $request]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $rescueRequest = RescueRequest::findOrFail($id);
        $rescueRequest->update($request->only(['status', 'description']));

        return response()->json(['data' => $rescueRequest, 'message' => 'Updated successfully']);
    }

    public function assign(Request $request, int $id): JsonResponse
    {
        $request->validate(['team_id' => 'required|exists:rescue_teams,id']);

        $rescueRequest = RescueRequest::with(['user', 'assignedTeam'])->findOrFail($id);
        $team = RescueTeam::findOrFail($request->team_id);

        $rescueRequest->update([
            'assigned_team_id' => $team->id,
            'status' => 'responding',
            'responded_at' => now(),
        ]);

        $team->update(['status' => 'on_duty']);

        // Notify the citizen and pass the alert to the broadcast event
        $alert = UserAlert::create([
            'user_id' => $rescueRequest->user_id,
            'alert_type' => 'rescue_assigned',
            'title' => 'Rescue Team Assigned',
            'message' => "{$team->team_name} has been assigned to your rescue request.",
            'data' => ['team_id' => $team->id, 'request_id' => $rescueRequest->id],
        ]);

        try {
            broadcast(new RescueAssigned($rescueRequest->fresh(['user', 'assignedTeam']), $alert));
        } catch (\Exception $e) {
            \Log::warning('Broadcast failed: ' . $e->getMessage());
        }

        return response()->json([
            'data' => $rescueRequest->fresh(['user', 'assignedTeam']),
            'message' => 'Team assigned successfully',
        ]);
    }

    public function complete(int $id): JsonResponse
    {
        $rescueRequest = RescueRequest::with('assignedTeam')->findOrFail($id);

        $rescueRequest->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        if ($rescueRequest->assignedTeam) {
            $rescueRequest->assignedTeam->update(['status' => 'available']);
        }

        UserAlert::create([
            'user_id'    => $rescueRequest->user_id,
            'alert_type' => 'rescue_assigned',
            'title'      => '✅ Rescue Request Completed',
            'message'    => 'Your rescue request has been successfully completed. Stay safe!',
            'data'       => ['request_id' => $rescueRequest->id],
        ]);

        return response()->json([
            'data' => $rescueRequest,
            'message' => 'Rescue request completed',
        ]);
    }

    public function cancel(int $id): JsonResponse
    {
        $rescueRequest = RescueRequest::with('assignedTeam')->findOrFail($id);

        if ($rescueRequest->assignedTeam) {
            $rescueRequest->assignedTeam->update(['status' => 'available']);
        }

        $rescueRequest->update(['status' => 'cancelled']);

        UserAlert::create([
            'user_id'    => $rescueRequest->user_id,
            'alert_type' => 'rescue_cancelled',
            'title'      => 'Rescue Request Cancelled',
            'message'    => 'Your rescue request has been cancelled by the admin.',
            'data'       => ['request_id' => $rescueRequest->id],
        ]);

        return response()->json([
            'data'    => $rescueRequest,
            'message' => 'Rescue request cancelled and team freed',
        ]);
    }
}
