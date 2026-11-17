<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Entidade da referência de pagamento (formato Multicaixa: entidade + referência + montante).
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('entity', 5)->nullable()->after('reference');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn('entity');
        });
    }
};
