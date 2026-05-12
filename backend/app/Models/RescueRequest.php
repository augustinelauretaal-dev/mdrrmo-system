<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RescueRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'assigned_team_id',
        'latitude',
        'longitude',
        'emergency_type',
        'status',
        'description',
        'victim_count',
        'contact_person',
        'contact_number',
        'responded_at',
        'completed_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'responded_at' => 'datetime',
        'completed_at' => 'datetime',
        'victim_count' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedTeam(): BelongsTo
    {
        return $this->belongsTo(RescueTeam::class, 'assigned_team_id');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['pending', 'responding', 'in_progress']);
    }
}
