<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Equipamiento extends Model
{
    use HasFactory;

    protected $table = 'equipamiento';

    protected $fillable = [
        'nombre',
    ];

    public function ejercicios(): HasMany
    {
        return $this->hasMany(Ejercicio::class, 'equipamiento_id');
    }
}
