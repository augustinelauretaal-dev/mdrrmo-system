<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RescueTeam;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeamController extends Controller
{
    public function index(): JsonResponse
    {
        $teams = RescueTeam::with(['members'])->get();
        return response()->json(['data' => $teams]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'team_name'      => 'required|string',
            'team_type'      => 'required|in:fire,medical,search_rescue,police',
            'contact_person' => 'required|string',
            'contact_number' => 'required|string',
        ]);

        $team = RescueTeam::create($request->all());
        return response()->json(['data' => $team->load('members'), 'message' => 'Team created'], 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => RescueTeam::with('members')->findOrFail($id)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $team = RescueTeam::findOrFail($id);
        $team->update($request->all());
        return response()->json(['data' => $team->load('members'), 'message' => 'Updated']);
    }

    public function destroy(int $id): JsonResponse
    {
        RescueTeam::findOrFail($id)->delete();
        return response()->json(['message' => 'Team deleted']);
    }

    public function updateLocation(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'latitude'  => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $team = RescueTeam::findOrFail($id);
        $team->update([
            'latitude'             => $request->latitude,
            'longitude'            => $request->longitude,
            'last_location_update' => now(),
        ]);

        return response()->json(['data' => $team, 'message' => 'Location updated']);
    }

    // GET /admin/teams/{id}/members
    public function members(int $id): JsonResponse
    {
        $team = RescueTeam::with('members')->findOrFail($id);
        return response()->json(['data' => $team->members]);
    }

    // GET /admin/teams/available-users  — users not in any team
    public function availableUsers(): JsonResponse
    {
        $assignedUserIds = \App\Models\TeamMember::pluck('user_id');
        $users = User::where('role', 'user')
            ->where('is_active', true)
            ->whereNotIn('id', $assignedUserIds)
            ->get(['id', 'full_name', 'barangay', 'phone_number']);

        return response()->json(['data' => $users]);
    }

    // POST /admin/teams/{id}/members
    public function addMember(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'role'    => 'in:leader,member',
        ]);

        $team = RescueTeam::findOrFail($id);

        // Check not already in another team
        $alreadyAssigned = \App\Models\TeamMember::where('user_id', $request->user_id)->exists();
        if ($alreadyAssigned) {
            return response()->json(['message' => 'User is already a member of another team'], 422);
        }

        $team->members()->attach($request->user_id, ['role' => $request->role ?? 'member']);
        $team->increment('member_count');

        return response()->json(['data' => $team->load('members'), 'message' => 'Member added']);
    }

    // DELETE /admin/teams/{id}/members/{userId}
    public function removeMember(int $id, int $userId): JsonResponse
    {
        $team = RescueTeam::findOrFail($id);
        $team->members()->detach($userId);
        $team->decrement('member_count');

        return response()->json(['data' => $team->load('members'), 'message' => 'Member removed']);
    }
}
