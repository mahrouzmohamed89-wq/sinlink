<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Traitement extends Model
{
    protected $fillable = [
        'patient_id',
        'medicament',
        'dosage',
        'heure',
        'frequence',
        'duree',
        'note',
        'pris',
        'date_prise',
    ];

    protected $casts = [
        'heure' => 'datetime:H:i',
    ];
}