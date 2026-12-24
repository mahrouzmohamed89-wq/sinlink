<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Medicament extends Model
{
    protected $fillable = [
        'nom',
        'dosage',
        'forme',
        'description',
        'est_generique',
        'medicament_reference_id',
        'necessite_ordonnance',
    ];

    protected $casts = [
        'est_generique' => 'boolean',
        'necessite_ordonnance' => 'boolean',
    ];

    public function medicamentReference(): BelongsTo
    {
        return $this->belongsTo(
            Medicament::class,
            'medicament_reference_id'
        );
    }

    public function generiques()
    {
        return $this->hasMany(
            Medicament::class,
            'medicament_reference_id'
        );
    }
    public function lignesOrdonnance(): HasMany
{
    return $this->hasMany(
        LigneOrdonnance::class,
        'medicament_id'
    );
}
public function stocks(): HasMany
{
    return $this->hasMany(Stock::class, 'medicament_id');
}
    
}