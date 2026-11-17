<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Pagamentos simulados
    |--------------------------------------------------------------------------
    | Quando activo, a confirmação das referências Multicaixa é feita pelo
    | próprio SIGAR (prova de conceito), sem ligação à EMIS ou aos bancos.
    */
    'pagamentos_simulados' => env('SIGAR_PAGAMENTOS_SIMULADOS', true),

    // Entidade usada nas referências geradas pelo SIGAR (valor fictício de demonstração).
    'entidade_pagamento' => env('SIGAR_ENTIDADE_PAGAMENTO', '10101'),

    // Número de dias de validade de uma referência de pagamento.
    'validade_referencia_dias' => (int) env('SIGAR_VALIDADE_REFERENCIA_DIAS', 3),

    // Envio de notificações por correio electrónico (além das notificações internas).
    'notificacoes_email' => env('SIGAR_NOTIFICACOES_EMAIL', true),

];
