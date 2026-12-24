<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('rendez_vous')) {
            return;
        }

        Schema::table('rendez_vous', function (Blueprint $table) {
            if (!Schema::hasColumn('rendez_vous', 'proposed_at')) {
                $table->timestamp('proposed_at')->nullable();
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('rendez_vous') && Schema::hasColumn('rendez_vous', 'proposed_at')) {
            Schema::table('rendez_vous', function (Blueprint $table) {
                $table->dropColumn('proposed_at');
            });
        }
    }
};
