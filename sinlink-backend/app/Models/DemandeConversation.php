<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DemandeConversation extends Model
{
    protected $table = 'demande_conversations';

   protected $fillable = [
    'ordonnance_id',
    'demandeur_id',
    'destinataire_id',
    'motif',
    'statut',
    'conversation_id',
];

    public function ordonnance(): BelongsTo
    {
        return $this->belongsTo(
            Ordonnance::class,
            'ordonnance_id'
        );
    }

    public function demandeur(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'demandeur_id'
        );
    }

    public function destinataire(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'destinataire_id'
        );
    }
}