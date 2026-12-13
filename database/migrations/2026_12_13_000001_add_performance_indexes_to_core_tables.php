<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('programmes', function (Blueprint $table) {
            $table->index('institution', 'programmes_institution_idx');
            $table->index('level', 'programmes_level_idx');
        });

        Schema::table('recommendations', function (Blueprint $table) {
            $table->index(['user_id', 'date_generated'], 'recommendations_user_date_idx');
            $table->index('dominant_trait', 'recommendations_dominant_trait_idx');
        });

        Schema::table('spm_results', function (Blueprint $table) {
            $table->index('stream', 'spm_results_stream_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index(['role', 'status'], 'users_role_status_idx');
        });
    }

    public function down(): void
    {
        Schema::table('programmes', function (Blueprint $table) {
            $table->dropIndex('programmes_institution_idx');
            $table->dropIndex('programmes_level_idx');
        });

        Schema::table('recommendations', function (Blueprint $table) {
            $table->dropIndex('recommendations_user_date_idx');
            $table->dropIndex('recommendations_dominant_trait_idx');
        });

        Schema::table('spm_results', function (Blueprint $table) {
            $table->dropIndex('spm_results_stream_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex('users_role_status_idx');
        });
    }
};
