<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements', 'pris')) {
                $table->boolean('pris')->default(false);
            }
            if (!Schema::hasColumn('traitements', 'date_prise')) {
                $table->date('date_prise')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            $table->dropColumn(['pris', 'date_prise']);
        });
    }
};
