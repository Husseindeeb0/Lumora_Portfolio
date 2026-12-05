<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id('inquiry_id');
            $table->string('name');
            $table->string('email');
            $table->string('country_code', 10)->nullable();
            $table->string('phone', 30);
            // Deleting a service keeps its inquiries and empties this column.
            $table->foreignId('spa_service_id')->nullable()->constrained('spa_services', 'spa_service_id')->nullOnDelete();
            $table->text('message');
            $table->boolean('is_read')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
    }
};
