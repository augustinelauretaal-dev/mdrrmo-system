<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rescue_teams', function (Blueprint $table) {
            $table->id();
            $table->string('team_name');
            $table->enum('team_type', ['fire', 'medical', 'search_rescue', 'police'])->default('search_rescue');
            $table->string('contact_person');
            $table->string('contact_number');
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->enum('status', ['available', 'on_duty', 'offline'])->default('available');
            $table->integer('member_count')->default(0);
            $table->timestamp('last_location_update')->nullable();
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rescue_teams');
    }
};
