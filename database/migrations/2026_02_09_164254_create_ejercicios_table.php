<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ejercicios', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 150);
            $table->string('slug', 150)->nullable();
            $table->foreignId('musculo_principal_id')->nullable()->constrained('musculos');
            $table->foreignId('equipamiento_id')->nullable()->constrained('equipamiento');
            $table->string('miniatura')->nullable();
            $table->string('gif')->nullable();
            $table->text('instrucciones')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ejercicios');
    }
};

