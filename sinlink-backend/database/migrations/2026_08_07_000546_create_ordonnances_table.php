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
    Schema::create('ordonnances', function (Blueprint $table) {
        $table->id();

        $table->foreignId('medecin_id')
              ->constrained('medecins', 'user_id')
              ->restrictOnDelete();

        $table->foreignId('patient_id')
              ->constrained('patients', 'user_id')
              ->restrictOnDelete();

        $table->string('code_ordonnance')->unique();

        $table->dateTime('date_prescription')->useCurrent();

        $table->enum('statut', [
            'EN_ATTENTE',
            'EN_COURS',
            'TERMINEE',
            'ANNULEE'
        ])->default('EN_ATTENTE');

        $table->text('remarque')->nullable();

        $table->date('date_expiration')->nullable();

        $table->boolean('ia_validee')->default(false);

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ordonnances');
    }
};
