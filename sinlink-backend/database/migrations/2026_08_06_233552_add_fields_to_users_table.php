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
        Schema::table('users', function (Blueprint $table) {
            $table->string('nom')->after('id');
            $table->string('prenom')->after('nom');
            $table->date('date_naissance')->nullable();
            $table->enum('sexe', ['Homme', 'Femme'])->nullable();
            $table->string('telephone')->unique()->nullable();
            $table->string('photo')->nullable();
            $table->string('adresse')->nullable();
            $table->enum('role', ['PATIENT', 'MEDECIN', 'PHARMACIEN', 'ADMIN'])->default('PATIENT');
            $table->enum('statut', ['EN_ATTENTE', 'ACTIF', 'REFUSE', 'SUSPENDU'])->default('EN_ATTENTE');
            $table->timestamp('derniere_connexion')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'nom',
                'prenom',
                'date_naissance',
                'sexe',
                'telephone',
                'photo',
                'adresse',
                'role',
                'statut',
                'derniere_connexion'
            ]);
        });
    }
};