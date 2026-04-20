<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('series_realizadas');
        Schema::dropIfExists('entrenamientos');

        Schema::table('rutina_ejercicio', function (Blueprint $table) {
            $table->index(['rutina_id', 'ejercicio_id'], 'rutina_ejercicio_rutina_ejercicio_index');
            $table->index(['rutina_id', 'orden'], 'rutina_ejercicio_rutina_orden_index');
        });

        Schema::table('entreno_ejercicio', function (Blueprint $table) {
            $table->index(['entreno_id', 'orden'], 'entreno_ejercicio_entreno_orden_index');
        });

        Schema::table('series_entreno', function (Blueprint $table) {
            $table->index(['entreno_ejercicio_id', 'orden'], 'series_entreno_ejercicio_orden_index');
        });
    }

    public function down(): void
    {
        Schema::table('series_entreno', function (Blueprint $table) {
            $table->dropIndex('series_entreno_ejercicio_orden_index');
        });

        Schema::table('entreno_ejercicio', function (Blueprint $table) {
            $table->dropIndex('entreno_ejercicio_entreno_orden_index');
        });

        Schema::table('rutina_ejercicio', function (Blueprint $table) {
            $table->dropIndex('rutina_ejercicio_rutina_ejercicio_index');
            $table->dropIndex('rutina_ejercicio_rutina_orden_index');
        });

        Schema::create('entrenamientos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('rutina_id')->nullable()->constrained('rutinas');
            $table->date('fecha');
            $table->integer('duracion')->nullable();
            $table->text('notas')->nullable();
            $table->timestamps();
        });

        Schema::create('series_realizadas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entrenamiento_id')->constrained('entrenamientos')->onDelete('cascade');
            $table->foreignId('ejercicio_id')->constrained('ejercicios')->onDelete('cascade');
            $table->integer('serie_num');
            $table->integer('repeticiones')->nullable();
            $table->decimal('peso', 5, 2)->nullable();
            $table->integer('rpe')->nullable();
            $table->timestamps();
        });
    }
};
