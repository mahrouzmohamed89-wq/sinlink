<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('analyses_medicales', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('patient_id');
            $table->unsignedBigInteger('medecin_id');
            $table->string('nom_fichier');
            $table->string('chemin_fichier');
            $table->string('type_fichier');
            $table->timestamp('date_envoi')->nullable()->useCurrent();
            $table->string('statut')->nullable()->default('ENVOYEE');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analyses_medicales');
    }
};
