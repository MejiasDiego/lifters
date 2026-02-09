<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RutinaEjercicio extends Model
{
    protected $table = 'rutina_ejercicio';

    protected $fillable = [
        'rutina_id',
        'ejercicio_id',
        'orden',
        'series',
        'repeticiones',
        'peso',
        'descanso',
        'notas',
    ];

    // Relación inversa con Rutina
    public function rutina()
    {
        return $this->belongsTo(Rutina::class);
    }

    // Relación inversa con Ejercicio
    public function ejercicio()
    {
        return $this->belongsTo(Ejercicio::class);
    }
}
