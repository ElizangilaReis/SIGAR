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

    // Endereço usado nos QR Codes dos documentos e recibos. Para ler o QR com o
    // telemóvel, tem de ser o IP do computador na rede (ex.: http://192.168.1.10:8000),
    // e não "localhost", que no telemóvel aponta para o próprio telemóvel.
    'url_publica' => env('SIGAR_URL_PUBLICA', env('APP_URL', 'http://localhost:8000')),

    // Envio de notificações por correio electrónico (além das notificações internas).
    'notificacoes_email' => env('SIGAR_NOTIFICACOES_EMAIL', true),

];
