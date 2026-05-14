<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'role',
        'full_name',
        'email',
        'password',
        'phone_number',
        'address',
        'barangay',
        'profile_photo',
        'latitude',
        'longitude',
        'is_active',
        'location_sharing_enabled',
        'last_location_update',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_location_update' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'location_sharing_enabled' => 'boolean',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    protected $appends = ['profile_photo_url'];

    public function getProfilePhotoUrlAttribute(): ?string
    {
        return $this->profile_photo
            ? asset('storage/' . $this->profile_photo)
            : null;
    }

    public function rescueRequests(): HasMany
    {
        return $this->hasMany(RescueRequest::class);
    }

    public function locationLogs(): HasMany
    {
        return $this->hasMany(LocationLog::class);
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(UserAlert::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeCitizens($query)
    {
        return $query->where('role', 'user');
    }
}
