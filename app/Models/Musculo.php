<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Musculo extends Model
{
    use HasFactory;

    protected $table = 'musculos';

    protected $fillable = [
        'nombre',
    ];

    public function ejerciciosPrincipales(): HasMany
    {
        return $this->hasMany(Ejercicio::class, 'musculo_principal_id');
    }
}
