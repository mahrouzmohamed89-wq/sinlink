<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    protected $fillable = [
        'conversation_id',
        'expediteur_id',
        'type_message',
        'contenu',
        'piece_jointe',
        'lu',
        'supprime',
        'date_envoi',
        'date_lecture',
    ];

    protected $casts = [
        'lu' => 'boolean',
        'supprime' => 'boolean',
        'date_envoi' => 'datetime',
        'date_lecture' => 'datetime',
    ];

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(
            Conversation::class,
            'conversation_id'
        );
    }

    public function expediteur(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'expediteur_id'
        );
    }
}