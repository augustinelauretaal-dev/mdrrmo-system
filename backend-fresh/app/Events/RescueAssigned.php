<?php

namespace App\Events;

use App\Models\RescueRequest;
use App\Models\UserAlert;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RescueAssigned implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public ?UserAlert $alert;

    public function __construct(public RescueRequest $request, ?UserAlert $alert = null)
    {
        $this->alert = $alert;
    }

    public function broadcastOn(): array
    {
        $channels = [
            new Channel('rescue-requests'),          // admin dashboard
        ];

        // Also push to the citizen's private channel so they get it in real-time
        if ($this->request->user_id) {
            $channels[] = new PrivateChannel("user.{$this->request->user_id}");
        }

        return $channels;
    }

    public function broadcastAs(): string
    {
        return 'RescueAssigned';
    }

    public function broadcastWith(): array
    {
        return [
            'request' => $this->request->toArray(),
            'alert'   => $this->alert?->toArray(),
        ];
    }
}
