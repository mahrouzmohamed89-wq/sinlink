<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Patient;

class AnalyseMedicale extends Model
{
    protected $table = 'analyses_medicales';

    public $timestamps = false;

    protected $fillable = [
        'patient_id',
        'medecin_id',
        'nom_fichier',
        'chemin_fichier',
        'type_fichier',
        'date_envoi',
        'statut',
    ];

    protected $casts = [
        'date_envoi' => 'datetime',
    ];

    public function medecin()
{
    return $this->belongsTo(User::class, 'medecin_id');
}

public function patient()
{
    return $this->belongsTo(Patient::class, 'patient_id');
}
}

