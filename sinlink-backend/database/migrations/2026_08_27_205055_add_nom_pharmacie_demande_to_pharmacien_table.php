<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pharmaciens', function (Blueprint $table) {
            $table->string('nom_pharmacie_demande', 150)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('pharmaciens', function (Blueprint $table) {
            $table->dropColumn('nom_pharmacie_demande');
        });
    }
};