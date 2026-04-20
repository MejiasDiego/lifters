<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EntrenoEjercicio extends Model
{
    use HasFactory;

    protected $table = 'entreno_ejercicio';

    protected $fillable = [
        'entreno_id',
        'ejercicio_id',
        'orden',
        'objetivo_series',
        'objetivo_repeticiones',
        'objetivo_descanso_s',
    ];

    protected function casts(): array
    {
        return [
            'orden' => 'integer',
            'objetivo_series' => 'integer',
            'objetivo_descanso_s' => 'integer',
        ];
    }

    public function entreno(): BelongsTo
    {
        return $this->belongsTo(Entreno::class);
    }

    public function ejercicio(): BelongsTo
    {
        return $this->belongsTo(Ejercicio::class, 'ejercicio_id');
    }

    public function series(): HasMany
    {
        return $this->hasMany(SeriesEntreno::class, 'entreno_ejercicio_id');
    }
}
