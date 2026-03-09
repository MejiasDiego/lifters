<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\SeriesEntreno;

class EntrenoEjercicio extends Model
{
    protected $table = 'entreno_ejercicio';

    protected $fillable = [
        'entreno_id',
        'ejercicio_id',
        'orden'
    ];

    public function ejercicio()
{
    return $this->belongsTo(Ejercicio::class, 'ejercicio_id');
}

public function series()
{
    return $this->hasMany(SeriesEntreno::class, 'entreno_ejercicio_id');
}


}
