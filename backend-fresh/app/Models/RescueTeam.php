<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class RescueTeam extends Model
{
    use HasFactory;

    protected $fillable = [
        'team_name',
        'team_type',
        'contact_person',
        'contact_number',
        'latitude',
        'longitude',
        'status',
        'member_count',
        'last_location_update',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'last_location_update' => 'datetime',
        'member_count' => 'integer',
    ];

    public function rescueRequests(): HasMany
    {
        return $this->hasMany(RescueRequest::class, 'assigned_team_id');
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'team_members', 'rescue_team_id', 'user_id')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', 'available');
    }
}
