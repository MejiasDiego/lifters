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
    Schema::create('entreno_ejercicio', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('entreno_id');
        $table->unsignedBigInteger('ejercicio_id');
        $table->integer('orden'); // Opción A: orden fijo
        $table->timestamps();

        $table->foreign('entreno_id')->references('id')->on('entrenos')->onDelete('cascade');
        $table->foreign('ejercicio_id')->references('id')->on('ejercicios');
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('entreno_ejercicio');
    }
};
