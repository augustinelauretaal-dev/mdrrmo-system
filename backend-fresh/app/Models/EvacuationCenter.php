<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EvacuationCenter extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'address',
        'barangay',
        'latitude',
        'longitude',
        'capacity',
        'current_occupancy',
        'contact_person',
        'contact_number',
        'status',
        'facilities',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'capacity' => 'integer',
        'current_occupancy' => 'integer',
        'facilities' => 'array',
    ];

    public function getOccupancyPercentageAttribute(): float
    {
        if ($this->capacity === 0) return 0;
        return round(($this->current_occupancy / $this->capacity) * 100, 1);
    }

    protected $appends = ['occupancy_percentage'];
}
