<?php

namespace App\Events;

use App\Models\Announcement;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AnnouncementBroadcasted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Announcement $announcement) {}

    public function broadcastOn(): array
    {
        return [new Channel('announcements')];
    }

    public function broadcastAs(): string
    {
        return 'AnnouncementBroadcasted';
    }

    public function broadcastWith(): array
    {
        return [
            'announcement' => $this->announcement->toArray(),
            // Generic alert shape so the frontend hook can prepend it directly
            'alert' => [
                'id'         => $this->announcement->id * -1, // temp negative id to avoid collision
                'alert_type' => 'announcement',
                'title'      => $this->announcement->title,
                'message'    => $this->announcement->message,
                'is_read'    => false,
                'created_at' => $this->announcement->published_at ?? now(),
                'data'       => ['announcement_id' => $this->announcement->id],
            ],
        ];
    }
}
