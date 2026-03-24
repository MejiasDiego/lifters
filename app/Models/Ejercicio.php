<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ejercicio extends Model
{
    use HasFactory;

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

    public function musculoPrincipal(): BelongsTo
    {
        return $this->belongsTo(Musculo::class, 'musculo_principal_id');
    }

    public function equipamiento(): BelongsTo
    {
        return $this->belongsTo(Equipamiento::class, 'equipamiento_id');
    }

    public function rutinas(): HasMany
    {
        return $this->hasMany(RutinaEjercicio::class);
    }
}
