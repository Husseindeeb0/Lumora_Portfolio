<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('spa_services', function (Blueprint $table) {
            $table->id('spa_service_id');
            $table->string('name');
            $table->text('short_description');
            $table->text('long_description')->nullable();
            $table->string('main_image_path')->nullable();
            $table->string('main_image_file_id')->nullable();
            $table->string('side_image_path')->nullable();
            $table->string('side_image_file_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('spa_services');
    }
};
