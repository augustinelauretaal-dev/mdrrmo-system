<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rescue_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('assigned_team_id')->nullable()->constrained('rescue_teams')->nullOnDelete();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->enum('emergency_type', [
                'medical', 'fire', 'flood', 'landslide',
                'accident', 'missing_person', 'other'
            ]);
            $table->enum('status', [
                'pending', 'responding', 'in_progress', 'completed', 'cancelled'
            ])->default('pending');
            $table->text('description')->nullable();
            $table->integer('victim_count')->default(1);
            $table->string('contact_person')->nullable();
            $table->string('contact_number')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index(['latitude', 'longitude']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rescue_requests');
    }
};
