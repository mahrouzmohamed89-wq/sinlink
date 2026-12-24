<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LigneBonDelivrance extends Model
{
    protected $table = 'lignes_bon_delivrance';

    protected $fillable = [
        'bon_delivrance_id',
        'medicament_id',
        'quantite_delivree',
        'prix_unitaire',
        'total_ligne',
    ];

    protected $casts = [
        'quantite_delivree' => 'integer',
        'prix_unitaire' => 'decimal:2',
        'total_ligne' => 'decimal:2',
    ];

    public function bon(): BelongsTo
    {
        return $this->belongsTo(
            BonDelivrance::class,
            'bon_delivrance_id'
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