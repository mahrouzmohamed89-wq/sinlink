<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LigneOrdonnance extends Model
{
    protected $fillable = [
        'ordonnance_id',
        'medicament_id',
        'frequence',
        'duree',
        'nombre_boites',
        'remarque',
        'ordre',
    ];

    public function ordonnance(): BelongsTo
    {
        return $this->belongsTo(
            Ordonnance::class,
            'ordonnance_id'
        );
    }

    public function medicament(): BelongsTo
    {
        return $this->belongsTo(
            Medicament::class,
            'medicament_id'
        );
    }
}