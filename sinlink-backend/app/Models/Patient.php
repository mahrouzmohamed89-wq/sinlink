<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    protected $table = 'patients';

    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

  protected $fillable = [
    'user_id',
    'groupe_sanguin',
    'allergies',
    'maladies_chroniques',
    'latitude',
    'longitude',
];

    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'user_id',
            'id'
        );
    }

    public function ordonnances(): HasMany
    {
        return $this->hasMany(
            Ordonnance::class,
            'patient_id',
            'id'
        );
    }
    public function demandesPharmacie(): HasMany
{
    return $this->hasMany(
        DemandePharmacie::class,
        'patient_id',
        'id'
    );
}
}