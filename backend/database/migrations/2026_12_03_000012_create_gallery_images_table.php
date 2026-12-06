<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_images', function (Blueprint $table) {
            $table->id('gallery_image_id');
            // A service that still has gallery images cannot be deleted.
            $table->foreignId('spa_service_id')->constrained('spa_services', 'spa_service_id')->restrictOnDelete();
            $table->string('image_path');
            $table->string('image_file_id');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_images');
    }
};
