<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeriesEntreno extends Model
{
    use HasFactory;

    protected $table = 'series_entreno';

    protected $fillable = [
        'entreno_ejercicio_id',
        'peso',
        'repeticiones',
        'orden',
        'completada',
    ];

    protected function casts(): array
    {
        return [
            'peso' => 'float',
            'repeticiones' => 'integer',
            'orden' => 'integer',
            'completada' => 'boolean',
        ];
    }

    public function entrenoEjercicio(): BelongsTo
    {
        return $this->belongsTo(EntrenoEjercicio::class, 'entreno_ejercicio_id');
    }
}
