<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ordonnance extends Model
{
    protected $fillable = [
        'medecin_id',
        'patient_id',
        'code_ordonnance',
        'date_prescription',
        'statut',
        'remarque',
        'date_expiration',
        'ia_validee',
        'lue_par_patient',
        'signature_snapshot_path',
'cachet_snapshot_path',
'verification_token',
    ];

    protected $casts = [
        'date_prescription' => 'datetime',
        'date_expiration' => 'date',
        'ia_validee' => 'boolean',
          'lue_par_patient' => 'boolean',
    ];

    public function medecin(): BelongsTo
    {
       return $this->belongsTo(
        Medecin::class,
        'medecin_id',
        'user_id'
    );
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(LigneOrdonnance::class, 'ordonnance_id');
    }
    public function demandesConversations(): HasMany
{
    return $this->hasMany(
        DemandeConversation::class,
        'ordonnance_id'
    );
}
public function demandesPharmacie(): HasMany
{
    return $this->hasMany(
        DemandePharmacie::class,
        'ordonnance_id',
        'id'
    );
}
public function bonDelivrance()
{
    return $this->hasOne(
        BonDelivrance::class,
        'ordonnance_id'
    );
}
}