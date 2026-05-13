<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE user_alerts MODIFY COLUMN alert_type ENUM(
            'rescue_assigned', 'rescue_cancelled', 'announcement',
            'evacuation_order', 'weather_warning', 'team_update'
        ) NOT NULL");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE user_alerts MODIFY COLUMN alert_type ENUM(
            'rescue_assigned', 'announcement',
            'evacuation_order', 'weather_warning', 'team_update'
        ) NOT NULL");
    }
};
