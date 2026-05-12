<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('rescue-requests', function ($user) {
    return $user->role === 'admin';
});

Broadcast::channel('location-updates', function ($user) {
    return $user->role === 'admin';
});

Broadcast::channel('user.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('announcements', function ($user) {
    return true; // All authenticated users
});
