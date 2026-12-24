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
    Schema::create('medicaments', function (Blueprint $table) {
        $table->id();

        $table->string('nom');
        $table->string('dosage');
        $table->string('forme');
        $table->text('description')->nullable();

        $table->boolean('est_generique')->default(false);

        $table->foreignId('medicament_reference_id')
              ->nullable()
              ->constrained('medicaments')
              ->nullOnDelete();

        $table->boolean('necessite_ordonnance')->default(true);

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('medicaments');
    }
};
