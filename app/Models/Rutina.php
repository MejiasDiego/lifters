<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rutina extends Model
{
    protected $table = 'rutinas';

    protected $fillable = [
        'nombre',
        'descripcion',
        'user_id',
    ];

    // 🟩 Relación con la tabla rutina_ejercicio
    public function ejercicios()
    {
        return $this->hasMany(\App\Models\RutinaEjercicio::class);
    }
}
