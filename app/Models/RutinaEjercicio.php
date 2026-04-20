<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RutinaEjercicio extends Model
{
    use HasFactory;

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

    protected function casts(): array
    {
        return [
            'orden' => 'integer',
            'series' => 'integer',
            'peso' => 'float',
            'descanso' => 'integer',
        ];
    }

    public function rutina(): BelongsTo
    {
        return $this->belongsTo(Rutina::class);
    }

    public function ejercicio(): BelongsTo
    {
        return $this->belongsTo(Ejercicio::class, 'ejercicio_id');
    }
}
