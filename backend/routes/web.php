<?php

use App\Http\Controllers\VerificationController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Páginas públicas abertas pelos QR Codes dos documentos e recibos.
Route::get('/verificar/{codigo}', [VerificationController::class, 'page'])
    ->name('verificar.documento');

Route::get('/verificar-recibo/{codigo}', [VerificationController::class, 'receiptPage'])
    ->name('verificar.recibo');
