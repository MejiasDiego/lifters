<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('aviso_sonoro')->default(true)->after('avatar_path');
            $table->boolean('aviso_vibracion')->default(false)->after('aviso_sonoro');
            $table->boolean('aviso_visual')->default(true)->after('aviso_vibracion');
            $table->boolean('descanso_auto_inicio')->default(true)->after('aviso_visual');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'aviso_sonoro',
                'aviso_vibracion',
                'aviso_visual',
                'descanso_auto_inicio',
            ]);
        });
    }
};
