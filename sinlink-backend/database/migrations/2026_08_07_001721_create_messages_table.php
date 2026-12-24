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
    Schema::create('messages', function (Blueprint $table) {
        $table->id();

        $table->foreignId('conversation_id')
              ->constrained('conversations')
              ->cascadeOnDelete();

        $table->foreignId('expediteur_id')
              ->constrained('users')
              ->cascadeOnDelete();

        $table->enum('type_message', [
            'TEXTE',
            'IMAGE',
            'FICHIER'
        ])->default('TEXTE');

        $table->text('contenu')->nullable();

        $table->string('piece_jointe')->nullable();

        $table->boolean('lu')->default(false);

        $table->boolean('supprime')->default(false);

        $table->timestamp('date_envoi')->useCurrent();

        $table->dateTime('date_lecture')->nullable();

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
