<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('series_realizadas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entrenamiento_id')->constrained('entrenamientos')->onDelete('cascade');
            $table->foreignId('ejercicio_id')->constrained('ejercicios')->onDelete('cascade');
            $table->integer('serie_num'); // Número de serie (1, 2, 3...)
            $table->integer('repeticiones')->nullable();
            $table->decimal('peso', 5, 2)->nullable(); // Ej: 22.5 kg
            $table->integer('rpe')->nullable(); // Esfuerzo percibido (opcional)
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('series_realizadas');
    }
};
