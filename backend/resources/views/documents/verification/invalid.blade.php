<!DOCTYPE html>

<html lang="pt">
<head>
    <meta charset="UTF-8">
    <title>Documento Inválido</title>
<style>
    body{
        font-family:Arial,sans-serif;
        background:#f8fafc;
        margin:0;
        padding:40px;
    }

    .card{
        max-width:700px;
        margin:auto;
        background:white;
        border-radius:12px;
        padding:40px;
        text-align:center;
        box-shadow:0 10px 30px rgba(0,0,0,.08);
    }

    .error{
        color:#dc2626;
        font-size:32px;
    }

    h1{
        color:#991b1b;
    }
</style>
</head>

<body>

<div class="card">
<div class="error">✕</div>

<h1>{{ ($tipo ?? null) === 'recibo' ? 'Recibo Não Encontrado' : 'Documento Não Encontrado' }}</h1>

<p>
    O código de verificação informado não corresponde
    a nenhum {{ ($tipo ?? null) === 'recibo' ? 'recibo' : 'documento' }} emitido pela Universidade Gregório Semedo.
</p>

<p>
    Caso tenha dúvidas, contacte a Secretaria Académica.
</p>
</div>

</body>
</html>
