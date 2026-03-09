<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('entrenos', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('user_id');
        $table->unsignedBigInteger('rutina_id')->nullable(); // entreno libre o desde rutina
        $table->timestamp('fecha_inicio')->nullable();
        $table->timestamp('fecha_fin')->nullable();
        $table->integer('duracion')->nullable(); // en segundos
        $table->integer('volumen_total')->default(0);
        $table->integer('series_totales')->default(0);
        $table->enum('estado', ['en_progreso', 'completado', 'cancelado'])->default('en_progreso');
        $table->timestamps();

        $table->foreign('user_id')->references('id')->on('users');
        $table->foreign('rutina_id')->references('id')->on('rutinas');
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('entrenos');
    }
};
