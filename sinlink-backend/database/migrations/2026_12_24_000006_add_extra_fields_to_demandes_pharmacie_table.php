<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('demandes_pharmacie', function (Blueprint $table) {
            if (!Schema::hasColumn('demandes_pharmacie', 'montant_total')) {
                $table->decimal('montant_total', 10, 2)->nullable();
            }
            if (!Schema::hasColumn('demandes_pharmacie', 'titulaire_ccp')) {
                $table->string('titulaire_ccp')->nullable();
            }
            if (!Schema::hasColumn('demandes_pharmacie', 'compte_ccp')) {
                $table->string('compte_ccp')->nullable();
            }
            if (!Schema::hasColumn('demandes_pharmacie', 'instructions_paiement')) {
                $table->text('instructions_paiement')->nullable();
            }
            if (!Schema::hasColumn('demandes_pharmacie', 'date_paiement_confirmee')) {
                $table->timestamp('date_paiement_confirmee')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('demandes_pharmacie', function (Blueprint $table) {
            $table->dropColumn(['montant_total', 'titulaire_ccp', 'compte_ccp', 'instructions_paiement', 'date_paiement_confirmee']);
        });
    }
};
