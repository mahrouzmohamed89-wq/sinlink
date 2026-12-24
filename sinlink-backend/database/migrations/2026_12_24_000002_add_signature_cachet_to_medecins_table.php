<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('medecins', function (Blueprint $table) {
            if (!Schema::hasColumn('medecins', 'signature_path')) {
                $table->string('signature_path')->nullable();
            }
            if (!Schema::hasColumn('medecins', 'cachet_path')) {
                $table->string('cachet_path')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('medecins', function (Blueprint $table) {
            $table->dropColumn(['signature_path', 'cachet_path']);
        });
    }
};
