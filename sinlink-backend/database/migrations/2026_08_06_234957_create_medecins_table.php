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
    Schema::create('medecins', function (Blueprint $table) {
        $table->foreignId('user_id')->primary()->constrained()->onDelete('cascade');

        $table->string('numero_ordre')->unique();
        $table->string('specialite');
        $table->string('nom_clinique')->nullable();
        $table->string('adresse_clinique')->nullable();
        $table->string('document_professionnel')->nullable();
        $table->string('telephone_professionnel')->nullable();

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('medecins');
    }
};
