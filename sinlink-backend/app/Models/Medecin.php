<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Medecin extends Model
{
    use HasFactory;

    protected $table = 'medecins';
    protected $primaryKey = 'user_id';

public $incrementing = false;

protected $keyType = 'int';

   protected $fillable = [
    'user_id',
    'numero_ordre',
    'specialite',
    'nom_clinique',
    'adresse_clinique',
    'document_professionnel',
    'telephone_professionnel',
    'signature_path',
    'cachet_path',
    'latitude',
    'longitude',
];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}