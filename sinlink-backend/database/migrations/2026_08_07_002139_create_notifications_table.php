<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
{
    Schema::create('notifications', function (Blueprint $table) {
        $table->id();

        $table->foreignId('user_id')
              ->constrained('users')
              ->cascadeOnDelete();

        $table->string('titre');

        $table->text('contenu');

        $table->enum('type', [
            'ORDONNANCE',
            'MESSAGE',
            'DEMANDE_CONVERSATION',
            'PHARMACIE',
            'SYSTEME'
        ]);

        $table->boolean('lu')->default(false);

        $table->string('lien')->nullable();

        $table->timestamps();
    });
}

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};