<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ejercicio extends Model
{
    protected $table = 'ejercicios';

    protected $fillable = [
        'nombre',
        'slug',
        'musculo_principal_id',
        'equipamiento_id',
        'miniatura',
        'gif',
        'instrucciones',
    ];

    public function musculoPrincipal()
    {
        return $this->belongsTo(Musculo::class, 'musculo_principal_id');
    }

    public function equipamiento()
    {
        return $this->belongsTo(Equipamiento::class, 'equipamiento_id');
    }

    public function rutinas()
{
    return $this->hasMany(\App\Models\RutinaEjercicio::class);
}

}
