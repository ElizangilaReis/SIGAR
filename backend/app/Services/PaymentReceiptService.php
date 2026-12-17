<?php

namespace App\Services;

use App\Models\Payment;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class PaymentReceiptService
{
    public function generate(Payment $payment): string
    {
        $payment->load([
            'student.user',
            'student.course.faculty',
            'documentRequest.documentType',
        ]);

        $verificationCode = strtoupper(Str::random(10));

        $verificationUrl = rtrim(config('sigar.url_publica'), '/') .
            '/verificar-recibo/' .
            $verificationCode;

        $qrCode = base64_encode(
            QrCode::format('svg')
                ->size(180)
                ->margin(1)
                ->generate($verificationUrl)
        );

        $pdf = Pdf::loadView('payments.receipt', [
            'payment' => $payment,
            'verificationCode' => $verificationCode,
            'verificationUrl' => $verificationUrl,
            'qrCode' => $qrCode,
        ])->setPaper('a4');

        $path = 'receipts/' . $payment->reference . '.pdf';

        $output = $pdf->output();

        Storage::disk('public')->put($path, $output);

        $payment->update([
            'receipt_path' => $path,
            'verification_code' => $verificationCode,
            'receipt_hash' => hash('sha256', $output),
        ]);

        return $path;
    }
}
