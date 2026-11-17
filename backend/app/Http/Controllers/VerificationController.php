<?php

namespace App\Http\Controllers;

use App\Models\DocumentRequest;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;

/**
 * Validação pública da autenticidade de documentos e recibos.
 * Não exige autenticação: basta o código impresso no documento (ou o QR Code).
 */
class VerificationController extends Controller
{
    /**
     * API: GET /api/verificar/{codigo}
     */
    public function verify(string $codigo): JsonResponse
    {
        $document = $this->findDocument($codigo);

        if (!$document) {
            return response()->json([
                'success' => false,
                'valid' => false,
                'message' => 'Documento inválido ou inexistente.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'valid' => true,
            'data' => [
                'reference' => $document->reference,
                'verification_code' => $document->verification_code,
                'issued_at' => $document->issued_at,
                'document_type' => $document->documentType->name,
                'student_name' => $document->student->user->name,
                'student_number' => $document->student->student_number,
                'course' => $document->student->course?->name,
                'faculty' => $document->student->course?->faculty?->name,
                'document_hash' => $document->document_hash,
                'status' => 'Autêntico'
            ]
        ]);
    }

    /**
     * API: GET /api/verificar-recibo/{codigo}
     */
    public function verifyReceipt(string $codigo): JsonResponse
    {
        $payment = $this->findReceipt($codigo);

        if (!$payment) {
            return response()->json([
                'success' => false,
                'valid' => false,
                'message' => 'Recibo inválido ou inexistente.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'valid' => true,
            'data' => [
                'reference' => $payment->reference,
                'entity' => $payment->entity,
                'amount' => $payment->amount,
                'payment_date' => $payment->payment_date,
                'document_type' => $payment->documentRequest?->documentType?->name,
                'student_name' => $payment->student->user->name,
                'student_number' => $payment->student->student_number,
                'simulated' => (bool) config('sigar.pagamentos_simulados'),
                'status' => 'Autêntico',
            ]
        ]);
    }

    /**
     * Página web aberta pelo QR Code do documento: GET /verificar/{codigo}
     */
    public function page(string $codigo)
    {
        $document = $this->findDocument($codigo);

        if (!$document) {
            return response()->view('documents.verification.invalid', [], 404);
        }

        return view('documents.verification.valid', compact('document'));
    }

    /**
     * Página web aberta pelo QR Code do recibo: GET /verificar-recibo/{codigo}
     */
    public function receiptPage(string $codigo)
    {
        $payment = $this->findReceipt($codigo);

        if (!$payment) {
            return response()->view('documents.verification.invalid', ['tipo' => 'recibo'], 404);
        }

        return view('documents.verification.receipt', compact('payment'));
    }

    private function findDocument(string $codigo): ?DocumentRequest
    {
        return DocumentRequest::with([
            'student.user',
            'student.course.faculty',
            'documentType'
        ])
            ->where('verification_code', strtoupper(trim($codigo)))
            ->whereNotNull('pdf_path')
            ->first();
    }

    private function findReceipt(string $codigo): ?Payment
    {
        return Payment::with([
            'student.user',
            'documentRequest.documentType'
        ])
            ->where('verification_code', strtoupper(trim($codigo)))
            ->where('status', Payment::PAGO)
            ->first();
    }
}
