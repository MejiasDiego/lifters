<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'unidad_peso')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('unidad_peso')->default('kg');
            });
        }

        if (! Schema::hasColumn('users', 'unidad_distancia')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('unidad_distancia')->default('km');
            });
        }

        if (! Schema::hasColumn('users', 'unidad_medida')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('unidad_medida')->default('cm');
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['unidad_peso', 'unidad_distancia', 'unidad_medida']);
        });
    }
};
