<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('home_contents', function (Blueprint $table) {
            $table->id('home_content_id');
            $table->text('about_text')->nullable();
            $table->string('about_image_path')->nullable();
            $table->string('about_image_file_id')->nullable();
            $table->text('mission')->nullable();
            $table->text('vision')->nullable();
            $table->string('services_section_title')->nullable();
            $table->string('extra_services_background_path')->nullable();
            $table->string('extra_services_background_file_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_contents');
    }
};
