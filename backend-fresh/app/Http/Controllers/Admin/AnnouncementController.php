<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\User;
use App\Models\UserAlert;
use App\Events\AnnouncementBroadcasted;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $announcements = Announcement::with('creator')
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json($announcements);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'priority' => 'required|in:low,medium,high,critical',
            'type' => 'required|in:general,weather_alert,evacuation,emergency,all_clear',
        ]);

        $announcement = Announcement::create([
            'created_by' => $request->user()->id,
            'title' => $request->title,
            'message' => $request->message,
            'priority' => $request->priority,
            'type' => $request->type,
            'is_published' => true,
            'published_at' => now(),
        ]);

        return response()->json([
            'data' => $announcement->load('creator'),
            'message' => 'Announcement created',
        ], 201);
    }

    public function publish(int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);
        $announcement->update(['is_published' => true, 'published_at' => now()]);

        return response()->json(['data' => $announcement, 'message' => 'Published']);
    }

    public function broadcast(int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);

        // Create alerts for all active citizens
        $citizens = User::citizens()->active()->pluck('id');
        $alerts = $citizens->map(fn($userId) => [
            'user_id' => $userId,
            'alert_type' => 'announcement',
            'title' => $announcement->title,
            'message' => $announcement->message,
            'data' => json_encode(['announcement_id' => $announcement->id]),
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ])->toArray();

        UserAlert::insert($alerts);

        try {
            broadcast(new AnnouncementBroadcasted($announcement));
        } catch (\Exception $e) {
            \Log::warning('Broadcast failed: ' . $e->getMessage());
        }

        return response()->json(['message' => 'Broadcasted to all citizens']);
    }

    public function destroy(int $id): JsonResponse
    {
        Announcement::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
