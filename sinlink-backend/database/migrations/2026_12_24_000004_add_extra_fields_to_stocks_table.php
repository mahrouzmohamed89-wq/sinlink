<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stocks', function (Blueprint $table) {
            if (!Schema::hasColumn('stocks', 'seuil_minimum')) {
                $table->integer('seuil_minimum')->default(10);
            }
            if (!Schema::hasColumn('stocks', 'prix')) {
                $table->decimal('prix', 10, 2)->default(0);
            }
        });
    }

    public function down(): void
    {
        Schema::table('stocks', function (Blueprint $table) {
            $table->dropColumn(['seuil_minimum', 'prix']);
        });
    }
};
