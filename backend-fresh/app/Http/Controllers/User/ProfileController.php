<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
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
            'full_name'                => 'sometimes|string|max:255',
            'phone_number'             => 'sometimes|string|max:20',
            'address'                  => 'sometimes|string|max:500',
            'barangay'                 => 'sometimes|string|max:100',
            'location_sharing_enabled' => 'sometimes|boolean',
            'current_password'         => 'sometimes|string',
            'password'                 => 'sometimes|string|min:8|confirmed',
        ]);

        $user = $request->user();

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
            'full_name', 'phone_number', 'address', 'barangay', 'location_sharing_enabled',
        ]));

        $user->save();

        return response()->json(['data' => $user, 'message' => 'Profile updated successfully']);
    }

    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $user = $request->user();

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
