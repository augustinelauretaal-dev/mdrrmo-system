<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user()]);
    }

    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'full_name'                => 'sometimes|string|max:255',
            'phone_number'             => 'sometimes|string|max:20',
            'address'                  => 'sometimes|string|max:500',
            'barangay'                 => 'sometimes|string|max:100',
            'location_sharing_enabled' => 'sometimes|boolean',
            'current_password'         => 'sometimes|string',
            'password'                 => 'sometimes|string|min:8|confirmed',
        ]);

        $user = $request->user();

        // Handle password change
        if ($request->filled('password')) {
            if (!$request->filled('current_password')) {
                return response()->json(['message' => 'Current password is required.'], 422);
            }
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json(['message' => 'Current password is incorrect.'], 422);
            }
            $user->password = Hash::make($request->password);
        }

        $user->fill($request->only([
            'full_name',
            'phone_number',
            'address',
            'barangay',
            'location_sharing_enabled',
        ]));

        $user->save();

        return response()->json(['data' => $user, 'message' => 'Profile updated successfully']);
    }
}
