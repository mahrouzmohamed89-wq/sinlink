<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'date_naissance',
        'sexe',
        'telephone',
        'photo',
        'adresse',
        'role',
        'statut',
        'derniere_connexion',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'date_naissance' => 'date',
            'derniere_connexion' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function patient(): HasOne
    {
        return $this->hasOne(
            Patient::class,
            'user_id',
            'id'
        );
    }

    public function medecin(): HasOne
    {
        return $this->hasOne(
            Medecin::class,
            'user_id',
            'id'
        );
    }

    public function pharmacien(): HasOne
    {
        return $this->hasOne(
            Pharmacien::class,
            'user_id',
            'id'
        );
    }

    public function messages(): HasMany
    {
        return $this->hasMany(
            Message::class,
            'expediteur_id',
            'id'
        );
    }

    public function demandesEnvoyees(): HasMany
    {
        return $this->hasMany(
            DemandeConversation::class,
            'demandeur_id',
            'id'
        );
    }

    public function demandesRecues(): HasMany
    {
        return $this->hasMany(
            DemandeConversation::class,
            'destinataire_id',
            'id'
        );
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(
            Notification::class,
            'user_id',
            'id'
        );
    }
}