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
    Schema::create('ligne_ordonnances', function (Blueprint $table) {
        $table->id();

        $table->foreignId('ordonnance_id')
              ->constrained('ordonnances')
              ->cascadeOnDelete();

        $table->foreignId('medicament_id')
              ->constrained('medicaments')
              ->restrictOnDelete();

        $table->string('frequence');
        $table->string('duree');

        $table->integer('nombre_boites');

        $table->text('remarque')->nullable();

        $table->integer('ordre')->default(1);

        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ligne_ordonnances');
    }
};
