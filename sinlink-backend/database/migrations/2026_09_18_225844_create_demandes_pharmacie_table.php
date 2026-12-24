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
       Schema::create('demandes_pharmacie', function (Blueprint $table) {
    $table->id();

    $table->foreignId('patient_id')
        ->constrained('patients')
        ->cascadeOnDelete();

    $table->foreignId('pharmacie_id')
        ->constrained('pharmacies')
        ->cascadeOnDelete();

    $table->foreignId('ordonnance_id')
        ->constrained('ordonnances')
        ->cascadeOnDelete();

    $table->enum('statut', [
        'EN_ATTENTE',
        'ACCEPTEE',
        'EN_PREPARATION',
        'PRETE',
        'REFUSEE',
    ])->default('EN_ATTENTE');

    $table->text('motif_refus')->nullable();

    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('demandes_pharmacie');
    }
};
