<?php

namespace App\Events;

use App\Models\RescueRequest;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RescueRequested implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public RescueRequest $request) {}

    public function broadcastOn(): array
    {
        return [new Channel('rescue-requests')];
    }

    public function broadcastAs(): string
    {
        return 'RescueRequested';
    }

    public function broadcastWith(): array
    {
        return ['request' => $this->request->toArray()];
    }
}
