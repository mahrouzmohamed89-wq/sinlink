<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Stock extends Model
{
   protected $fillable = [
    'pharmacie_id',
    'medicament_id',
    'quantite',
    'seuil_minimum',
    'prix',
];
    protected $casts = [
    'quantite' => 'integer',
    'seuil_minimum' => 'integer',
    'prix' => 'decimal:2',
];

    public function pharmacie(): BelongsTo
    {
        return $this->belongsTo(
            Pharmacie::class,
            'pharmacie_id'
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