<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DemandePharmacie extends Model
{protected $table = 'demandes_pharmacie';
  protected $fillable = [
    'patient_id',
    'pharmacie_id',
    'ordonnance_id',
    'statut',
    'motif_refus',
    'montant_total',
    'titulaire_ccp',
    'compte_ccp',
    'instructions_paiement',
    'date_paiement_confirmee',
];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(
            Patient::class,
            'patient_id'
        );
    }

    public function pharmacie(): BelongsTo
    {
        return $this->belongsTo(
            Pharmacie::class,
            'pharmacie_id'
        );
    }

    public function ordonnance(): BelongsTo
    {
        return $this->belongsTo(
            Ordonnance::class,
            'ordonnance_id'
        );
    }
}