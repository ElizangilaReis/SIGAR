<!DOCTYPE html>

<html lang="pt">
<head>
    <meta charset="UTF-8">
    <title>Recibo Verificado</title>
<style>
    body{
        font-family:Arial,sans-serif;
        background:#f8fafc;
        margin:0;
        padding:40px;
    }

    .card{
        max-width:800px;
        margin:auto;
        background:white;
        border-radius:12px;
        padding:40px;
        box-shadow:0 10px 30px rgba(0,0,0,.08);
    }

    .success{
        color:#16a34a;
        font-size:32px;
        text-align:center;
    }

    h1{
        text-align:center;
        color:#1e3a8a;
    }

    table{
        width:100%;
        margin-top:30px;
        border-collapse:collapse;
    }

    td{
        padding:12px;
        border-bottom:1px solid #e5e7eb;
    }

    td:first-child{
        font-weight:bold;
        width:40%;
    }

    .footer{
        text-align:center;
        margin-top:30px;
        color:#6b7280;
        font-size:13px;
    }
</style>
</head>

<body>

<div class="card">
<div class="success">✓</div>

<h1>Recibo Verificado</h1>

<p style="text-align:center;">
    Este recibo foi emitido pelo SIGAR da
    <strong>Universidade Gregório Semedo</strong>.
</p>

<table>
    <tr><td>Estudante</td><td>{{ $payment->student->user->name }}</td></tr>
    <tr><td>N.º de estudante</td><td>{{ $payment->student->student_number }}</td></tr>
    <tr><td>Documento pago</td><td>{{ $payment->documentRequest?->documentType?->name }}</td></tr>
    <tr><td>Entidade / Referência</td><td>{{ $payment->entity }} / {{ $payment->reference }}</td></tr>
    <tr><td>Montante</td><td>{{ number_format($payment->amount, 2, ',', '.') }} Kz</td></tr>
    <tr><td>Data do pagamento</td><td>{{ optional($payment->payment_date)->format('d/m/Y H:i') }}</td></tr>
    <tr><td>Hash SHA-256</td><td style="font-size:11px;">{{ $payment->receipt_hash }}</td></tr>
</table>

@if(config('sigar.pagamentos_simulados'))
<p class="footer">Pagamento confirmado em modo de demonstração (referência Multicaixa simulada).</p>
@endif

<div class="footer">
    SIGAR — Plataforma Web de Autoatendimento Académico<br>
    Universidade Gregório Semedo
</div>
</div>

</body>
</html>
