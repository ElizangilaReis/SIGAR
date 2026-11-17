<?php

use App\Models\Payment;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
| Marca como "Expirado" as referências de pagamento pendentes fora do prazo.
| Execução manual: php artisan sigar:expirar-pagamentos
*/
Artisan::command('sigar:expirar-pagamentos', function () {
    $total = Payment::expireOverdue();
    $this->info("Referências expiradas: {$total}");
})->purpose('Expirar referências de pagamento pendentes fora do prazo');

Schedule::command('sigar:expirar-pagamentos')->hourly();
