<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('entreno_ejercicio', function (Blueprint $table) {
            $table->unsignedInteger('objetivo_series')->nullable()->after('orden');
            $table->string('objetivo_repeticiones', 50)->nullable()->after('objetivo_series');
            $table->unsignedInteger('objetivo_descanso_s')->nullable()->after('objetivo_repeticiones');
        });
    }

    public function down(): void
    {
        Schema::table('entreno_ejercicio', function (Blueprint $table) {
            $table->dropColumn([
                'objetivo_series',
                'objetivo_repeticiones',
                'objetivo_descanso_s',
            ]);
        });
    }
};
