<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('highlights', function (Blueprint $table) {
            $table->string('category')->default('highlight')->after('title'); // highlight | news | event
            $table->text('content')->nullable()->after('description');
            $table->string('image_url')->nullable()->after('content');
            $table->boolean('is_featured')->default(false)->after('is_active');
            $table->timestamp('published_at')->nullable()->after('is_featured');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->after('published_at');
        });
    }

    public function down(): void
    {
        Schema::table('highlights', function (Blueprint $table) {
            $table->dropColumn(['category', 'content', 'image_url', 'is_featured', 'published_at', 'created_by']);
        });
    }
};
