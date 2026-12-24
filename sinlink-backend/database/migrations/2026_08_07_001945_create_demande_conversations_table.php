<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
  public function up(): void
{
    Schema::create('demande_conversations', function (Blueprint $table) {
        $table->id();

        $table->foreignId('ordonnance_id')
              ->nullable()
              ->constrained('ordonnances')
              ->cascadeOnDelete();

        $table->foreignId('demandeur_id')
              ->constrained('users')
              ->cascadeOnDelete();

        $table->foreignId('destinataire_id')
              ->constrained('users')
              ->cascadeOnDelete();

        $table->text('motif')->nullable();

        $table->enum('statut', [
            'EN_ATTENTE',
            'ACCEPTEE',
            'REFUSEE'
        ])->default('EN_ATTENTE');

        $table->unsignedBigInteger('conversation_id')->nullable();

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('demande_conversations');
    }
};
