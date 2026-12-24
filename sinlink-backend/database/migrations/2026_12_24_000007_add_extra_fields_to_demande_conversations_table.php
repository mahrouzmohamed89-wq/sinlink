<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('demande_conversations', function (Blueprint $table) {
            if (!Schema::hasColumn('demande_conversations', 'motif')) {
                $table->text('motif')->nullable();
            }
            if (!Schema::hasColumn('demande_conversations', 'conversation_id')) {
                $table->unsignedBigInteger('conversation_id')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('demande_conversations', function (Blueprint $table) {
            $table->dropColumn(['motif', 'conversation_id']);
        });
    }
};
