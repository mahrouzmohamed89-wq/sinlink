<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmaciens', function (Blueprint $table) {
            $table->string('adresse_pharmacie_demande')
                ->nullable()
                ->after('nom_pharmacie_demande');

            $table->string('telephone_pharmacie_demande')
                ->nullable()
                ->after('adresse_pharmacie_demande');
        });
    }

    public function down(): void
    {
        Schema::table('pharmaciens', function (Blueprint $table) {
            $table->dropColumn([
                'adresse_pharmacie_demande',
                'telephone_pharmacie_demande',
            ]);
        });
    }
};