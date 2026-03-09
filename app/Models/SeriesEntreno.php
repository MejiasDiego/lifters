<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeriesEntreno extends Model
{
    protected $table = 'series_entreno';

    protected $fillable = [
        'entreno_ejercicio_id',
        'peso',
        'repeticiones',
        'created_at',
        'updated_at'
    ];

    public function entrenoEjercicio()
    {
        return $this->belongsTo(EntrenoEjercicio::class, 'entreno_ejercicio_id');
    }
}
