<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\User;
use App\Models\Pharmacie;

class Pharmacien extends Model
{
    protected $table = 'pharmaciens';

    protected $primaryKey = 'user_id';

    public $incrementing = false;

    protected $keyType = 'int';

    protected $fillable = [
        'user_id',
        'pharmacie_id',
        'numero_agrement',
        'document_professionnel',
        'nom_pharmacie_demande',
        'adresse_pharmacie_demande',
        'telephone_pharmacie_demande',
    ];

    /*
    |--------------------------------------------------------------------------
    | USER
    |--------------------------------------------------------------------------
    */

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /*
    |--------------------------------------------------------------------------
    | PHARMACIE CONFIRMÉE
    |--------------------------------------------------------------------------
    */

    public function pharmacie(): BelongsTo
    {
        return $this->belongsTo(Pharmacie::class, 'pharmacie_id');
    }
}