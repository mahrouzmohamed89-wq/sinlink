<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ordonnances', function (Blueprint $table) {
            if (!Schema::hasColumn('ordonnances', 'lue_par_patient')) {
                $table->boolean('lue_par_patient')->default(false);
            }
            if (!Schema::hasColumn('ordonnances', 'signature_snapshot_path')) {
                $table->string('signature_snapshot_path')->nullable();
            }
            if (!Schema::hasColumn('ordonnances', 'cachet_snapshot_path')) {
                $table->string('cachet_snapshot_path')->nullable();
            }
            if (!Schema::hasColumn('ordonnances', 'verification_token')) {
                $table->string('verification_token')->nullable()->unique();
            }
        });
    }

    public function down(): void
    {
        Schema::table('ordonnances', function (Blueprint $table) {
            $table->dropColumn(['lue_par_patient', 'signature_snapshot_path', 'cachet_snapshot_path', 'verification_token']);
        });
    }
};
