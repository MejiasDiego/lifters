<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Entreno extends Model
{
    use HasFactory;

    protected $table = 'entrenos';

    protected $fillable = [
        'user_id',
        'rutina_id',
        'fecha_inicio',
        'fecha_fin',
        'duracion',
        'volumen_total',
        'series_totales',
        'estado',
    ];

    protected function casts(): array
    {
        return [
            'fecha_inicio' => 'datetime',
            'fecha_fin' => 'datetime',
            'duracion' => 'integer',
            'volumen_total' => 'integer',
            'series_totales' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function rutina(): BelongsTo
    {
        return $this->belongsTo(Rutina::class);
    }

    public function ejercicios(): HasMany
    {
        return $this->hasMany(EntrenoEjercicio::class);
    }
}
