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

   public function ejercicios()
{
    return $this->hasMany(RutinaEjercicio::class);
}

}
