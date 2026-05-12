<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()]);
    }

    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'full_name' => 'sometimes|string|max:255',
            'phone_number' => 'sometimes|string',
            'address' => 'sometimes|string',
            'barangay' => 'sometimes|string',
            'location_sharing_enabled' => 'sometimes|boolean',
        ]);

        $user = $request->user();
        $user->update($request->only([
            'full_name', 'phone_number', 'address', 'barangay', 'location_sharing_enabled',
        ]));

        return response()->json(['data' => $user, 'message' => 'Profile updated']);
    }
}
