<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeamMember extends Model
{
    protected $fillable = ['rescue_team_id', 'user_id', 'role'];

    public function team(): BelongsTo
    {
        return $this->belongsTo(RescueTeam::class, 'rescue_team_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
