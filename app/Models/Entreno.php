<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Entreno extends Model
{
    protected $fillable = [
        'user_id',
        'rutina_id',
        'fecha_inicio',
        'fecha_fin',
        'duracion',
        'volumen_total',
        'series_totales',
        'estado'
    ];

    public function ejercicios()
    {
        return $this->hasMany(EntrenoEjercicio::class);
    }
}

