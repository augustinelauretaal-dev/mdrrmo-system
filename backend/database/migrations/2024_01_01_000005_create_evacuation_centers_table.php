<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evacuation_centers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('address');
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->integer('capacity');
            $table->integer('current_occupancy')->default(0);
            $table->string('contact_person')->nullable();
            $table->string('contact_number')->nullable();
            $table->enum('status', ['open', 'closing', 'closed'])->default('open');
            $table->json('facilities')->nullable();
            $table->timestamps();

            $table->index(['status', 'latitude', 'longitude']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evacuation_centers');
    }
};
