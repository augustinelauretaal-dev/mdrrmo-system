<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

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

    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $user = $request->user();

        // Delete old photo if exists
        if ($user->profile_photo) {
            Storage::disk('public')->delete($user->profile_photo);
        }

        $path = $request->file('photo')->store('avatars', 'public');
        $user->update(['profile_photo' => $path]);

        return response()->json(['data' => $user, 'message' => 'Avatar updated']);
    }

    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->profile_photo) {
            Storage::disk('public')->delete($user->profile_photo);
            $user->update(['profile_photo' => null]);
        }

        return response()->json(['data' => $user, 'message' => 'Avatar removed']);
    }
}
