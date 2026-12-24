<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BonDelivrance extends Model
{
    protected $table = 'bons_delivrance';

    protected $fillable = [
        'ordonnance_id',
        'pharmacie_id',
        'patient_id',
        'total_general',
        'date_delivrance',
    ];

    protected $casts = [
        'total_general' => 'decimal:2',
        'date_delivrance' => 'datetime',
    ];

    public function ordonnance(): BelongsTo
    {
        return $this->belongsTo(
            Ordonnance::class,
            'ordonnance_id'
        );
    }

    public function pharmacie(): BelongsTo
    {
        return $this->belongsTo(
            Pharmacie::class,
            'pharmacie_id'
        );
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(
            Patient::class,
            'patient_id'
        );
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(
            LigneBonDelivrance::class,
            'bon_delivrance_id'
        );
    }
}