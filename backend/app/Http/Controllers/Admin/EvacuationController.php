<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EvacuationCenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EvacuationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(EvacuationCenter::paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string',
            'address' => 'required|string',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'capacity' => 'required|integer|min:1',
        ]);

        $center = EvacuationCenter::create($request->all());
        return response()->json(['data' => $center, 'message' => 'Created'], 201);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => EvacuationCenter::findOrFail($id)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $center = EvacuationCenter::findOrFail($id);
        $center->update($request->all());
        return response()->json(['data' => $center, 'message' => 'Updated']);
    }

    public function destroy(int $id): JsonResponse
    {
        EvacuationCenter::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function updateOccupancy(Request $request, int $id): JsonResponse
    {
        $request->validate(['current_occupancy' => 'required|integer|min:0']);
        $center = EvacuationCenter::findOrFail($id);
        $center->update(['current_occupancy' => $request->current_occupancy]);
        return response()->json(['data' => $center, 'message' => 'Occupancy updated']);
    }
}
