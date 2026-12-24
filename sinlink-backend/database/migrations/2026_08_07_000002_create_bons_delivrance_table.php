<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bons_delivrance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ordonnance_id')->constrained('ordonnances')->onDelete('cascade');
            $table->foreignId('pharmacie_id')->constrained('pharmacies')->onDelete('cascade');
            $table->foreignId('patient_id')->constrained('patients')->onDelete('cascade');
            $table->decimal('total_general', 12, 2)->default(0);
            $table->timestamp('date_delivrance');
            $table->timestamps();
            $table->unique(['ordonnance_id', 'pharmacie_id']);
        });

        Schema::create('lignes_bon_delivrance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bon_delivrance_id')->constrained('bons_delivrance')->onDelete('cascade');
            $table->foreignId('medicament_id')->constrained('medicaments')->onDelete('restrict');
            $table->integer('quantite_delivree');
            $table->decimal('prix_unitaire', 10, 2);
            $table->decimal('total_ligne', 12, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lignes_bon_delivrance');
        Schema::dropIfExists('bons_delivrance');
    }
};
