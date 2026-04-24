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
        Schema::table('items', function (Blueprint $table) {
            $table->foreignId('item_unit_id')->nullable()->after('item_type_id')->constrained()->onDelete('set null');
            $table->foreignId('item_account_id')->nullable()->after('item_unit_id')->constrained('accounts')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('item_unit_id');
            $table->dropConstrainedForeignId('item_account_id');
        });
    }
};
