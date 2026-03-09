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
    Schema::create('series_entreno', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('entreno_ejercicio_id');
        $table->float('peso')->nullable();
        $table->integer('repeticiones')->nullable();
        $table->integer('orden'); // orden de la serie dentro del ejercicio
        $table->timestamps();

        $table->foreign('entreno_ejercicio_id')->references('id')->on('entreno_ejercicio')->onDelete('cascade');
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('series_entreno');
    }
};
