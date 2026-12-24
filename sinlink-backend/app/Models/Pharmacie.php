<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Pharmacien;
use App\Models\Stock;

class Pharmacie extends Model
{
    protected $table = 'pharmacies';

    protected $fillable = [
        'nom',
        'adresse',
        'telephone',
        'email',
        'latitude',
        'longitude',
        'horaires',
        'photo',
        'est_garde',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'est_garde' => 'boolean',
    ];

    // =========================================================
    // PHARMACIENS
    // =========================================================

    public function pharmaciens(): HasMany
    {
        return $this->hasMany(
            Pharmacien::class,
            'pharmacie_id',
            'id'
        );
    }

    // =========================================================
    // STOCKS
    // =========================================================

    public function stocks(): HasMany
    {
        return $this->hasMany(
            Stock::class,
            'pharmacie_id',
            'id'
        );
    }
    public function demandesPharmacie(): HasMany
{
    return $this->hasMany(
        DemandePharmacie::class,
        'pharmacie_id',
        'id'
    );
}
}

