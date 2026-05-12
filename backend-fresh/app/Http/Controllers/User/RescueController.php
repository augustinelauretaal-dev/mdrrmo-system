<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\RescueRequest;
use App\Events\RescueRequested;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RescueController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $requests = RescueRequest::with('assignedTeam')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['data' => $requests]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'latitude'       => 'required|numeric|between:-90,90',
            'longitude'      => 'required|numeric|between:-180,180',
            'emergency_type' => 'required|in:medical,fire,flood,landslide,accident,missing_person,other',
            'description'    => 'nullable|string|max:1000',
            'victim_count'   => 'nullable|integer|min:1',
            'contact_person' => 'nullable|string',
            'contact_number' => 'nullable|string',
        ]);

        $rescueRequest = RescueRequest::create([
            'user_id'        => $request->user()->id,
            'latitude'       => $request->latitude,
            'longitude'      => $request->longitude,
            'emergency_type' => $request->emergency_type,
            'description'    => $request->description,
            'victim_count'   => $request->victim_count ?? 1,
            'contact_person' => $request->contact_person ?? $request->user()->full_name,
            'contact_number' => $request->contact_number ?? $request->user()->phone_number,
            'status'         => 'pending',
        ]);

        try {
            broadcast(new RescueRequested($rescueRequest->load('user')))->toOthers();
        } catch (\Exception $e) {
            \Log::warning('Broadcast failed: ' . $e->getMessage());
        }

        return response()->json([
            'data'    => $rescueRequest,
            'message' => 'SOS request sent. MDRRMO has been alerted.',
        ], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $rescueRequest = RescueRequest::with(['user', 'assignedTeam'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json(['data' => $rescueRequest]);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $rescueRequest = RescueRequest::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if ($rescueRequest->status !== 'pending') {
            return response()->json(['message' => 'Only pending requests can be cancelled.'], 422);
        }

        $rescueRequest->update(['status' => 'cancelled']);

        return response()->json([
            'data'    => $rescueRequest,
            'message' => 'Rescue request cancelled.',
        ]);
    }
}
