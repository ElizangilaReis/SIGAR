<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Requests\UpdatePaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use App\Models\DocumentRequest;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Services\NotificationService;
use App\Models\Student;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    /**
     * Listar pagamentos.
     */
    public function index(): JsonResponse
    {
        Payment::expireOverdue();

        $payments = Payment::with([
            'student.user',
            'documentRequest.documentType'
        ])->latest()->get();

        return response()->json([
            'success' => true,
            'data' => PaymentResource::collection($payments)
        ]);
    }

    /**
     * Criar pagamento.
     */
    public function store(StorePaymentRequest $request): JsonResponse
    {
        try {

            $documentRequest = DocumentRequest::with('documentType')
                ->findOrFail($request->document_request_id);

            $payment = Payment::create([
                'student_id' => $request->student_id,
                'document_request_id' => $request->document_request_id,
                'amount' => $documentRequest->documentType->price,
                'payment_method' => 'Referência',
                'status' => 'Pendente',
                'expiry_date' => now()->addDays(3)
            ]);

            $payment->load([
                'student.user',
                'documentRequest.documentType'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Pagamento criado com sucesso.',
                'data' => new PaymentResource($payment)
            ], 201);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Erro ao criar pagamento.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);

        }
    }

    /**
     * Visualizar pagamento.
     */
    public function show(Payment $payment): JsonResponse
    {
        $payment->load([
            'student.user',
            'documentRequest.documentType'
        ]);

        return response()->json([
            'success' => true,
            'data' => new PaymentResource($payment)
        ]);
    }

    /**
     * Actualizar pagamento.
     */
    public function update(
        UpdatePaymentRequest $request,
        Payment $payment
    ): JsonResponse
    {
        try {

            $data = $request->validated();

            $previousStatus = $payment->status;

            if ($data['status'] === Payment::PAGO && empty($data['payment_date']) && !$payment->payment_date) {
                $data['payment_date'] = now();
            }

            DB::transaction(function () use ($payment, $data) {
                $payment->update($data);

                if ($payment->status === Payment::PAGO
                    && $payment->documentRequest
                    && $payment->documentRequest->status === 'Pendente') {
                    $payment->documentRequest->update(['status' => 'Em Processamento']);
                }
            });

            $payment->load([
                'student.user',
                'documentRequest.documentType'
            ]);

            $this->notifyStatusChange($payment, $previousStatus);

            return response()->json([
                'success' => true,
                'message' => 'Pagamento actualizado com sucesso.',
                'data' => new PaymentResource($payment)
            ]);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Erro ao actualizar pagamento.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);

        }
    }

    /**
     * Estudante confirma que efectuou o pagamento.
     *
     * Simulação: num cenário real, a confirmação chegaria da EMIS/banco.
     * Nesta prova de conceito, o SIGAR regista a confirmação directamente.
     */
    public function confirmPayment(Request $request, Payment $payment)
    {
        $student = Student::where('user_id', $request->user()->id)->first();

        if (!$student || $payment->student_id !== $student->id) {
            return response()->json([
                'success' => false,
                'message' => 'Pagamento não encontrado.'
            ], 404);
        }

        if ($payment->status === Payment::PAGO) {
            return response()->json([
                'success' => true,
                'message' => 'Pagamento já confirmado.'
            ]);
        }

        if ($payment->isOverdue()) {
            $payment->update(['status' => Payment::EXPIRADO]);
        }

        if ($payment->status !== Payment::PENDENTE) {
            return response()->json([
                'success' => false,
                'message' => $payment->status === Payment::EXPIRADO
                    ? 'A referência de pagamento expirou. Registe um novo pedido para obter uma nova referência.'
                    : 'Esta referência de pagamento foi cancelada.',
            ], 422);
        }

        try {
            DB::transaction(function () use ($payment) {
                $payment->update([
                    'status' => Payment::PAGO,
                    'payment_date' => now(),
                ]);

                if ($payment->documentRequest && $payment->documentRequest->status === 'Pendente') {
                    $payment->documentRequest->update([
                        'status' => 'Em Processamento',
                    ]);
                }
            });

            $payment->load('documentRequest.documentType');

            NotificationService::notifyStaff(
                'Pagamento confirmado',
                'O pagamento da referência ' . $payment->reference . ' foi confirmado pelo estudante.'
            );

            NotificationService::notifyStudent(
                $student->user_id,
                'Pagamento confirmado',
                'O pagamento da referência ' . $payment->reference . ' foi confirmado. O pedido '
                    . ($payment->documentRequest?->reference ?? '') . ' passou para "Em Processamento"'
                    . ' e o recibo já pode ser descarregado.'
            );

            return response()->json([
                'success' => true,
                'message' => 'Pagamento confirmado com sucesso.',
                'data' => new PaymentResource($payment->fresh(['documentRequest.documentType'])),
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao confirmar pagamento', [
                'payment_id' => $payment->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro interno ao confirmar pagamento.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Alterar apenas o estado do pagamento (administrador).
     */
    public function changeStatus(Request $request, Payment $payment): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:Pendente,Pago,Expirado,Cancelado',
        ]);

        $previousStatus = $payment->status;

        DB::transaction(function () use ($request, $payment) {
            $payment->update([
                'status' => $request->status,
                'payment_date' => $request->status === Payment::PAGO
                    ? ($payment->payment_date ?? now())
                    : $payment->payment_date,
            ]);

            if ($payment->status === Payment::PAGO
                && $payment->documentRequest
                && $payment->documentRequest->status === 'Pendente') {
                $payment->documentRequest->update(['status' => 'Em Processamento']);
            }
        });

        $payment->load(['student.user', 'documentRequest.documentType']);

        $this->notifyStatusChange($payment, $previousStatus);

        return response()->json([
            'success' => true,
            'message' => 'Estado do pagamento actualizado com sucesso.',
            'data' => new PaymentResource($payment),
        ]);
    }

    /**
     * Remover pagamento.
     */
    public function destroy(Payment $payment): JsonResponse
    {
        try {

            $payment->delete();

            return response()->json([
                'success' => true,
                'message' => 'Pagamento removido com sucesso.'
            ]);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Erro ao remover pagamento.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);

        }
    }

    /**
     * Pagamentos do estudante autenticado.
     */
    public function myPayments(Request $request)
    {
        Payment::expireOverdue();

        $student = Student::where(
            'user_id',
            $request->user()->id
        )->first();

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Estudante não encontrado.'
            ], 404);
        }

        $payments = Payment::with([
            'documentRequest.documentType'
        ])
            ->where('student_id', $student->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => PaymentResource::collection($payments)
        ]);
    }

    /**
     * Histórico de pagamentos para funcionários.
     */
    public function employeePayments(): JsonResponse
    {
        Payment::expireOverdue();

        $payments = Payment::with([
            'student.user',
            'documentRequest.documentType'
        ])
        ->latest()
        ->get();

        return response()->json([
            'success' => true,
            'data' => PaymentResource::collection($payments)
        ]);
    }

    public function downloadReceipt(
        Request $request,
        Payment $payment
        )
        {
        $student = Student::where(
        'user_id',
        $request->user()->id
        )->first();

        if (!$student || $payment->student_id !== $student->id) {
            return response()->json([
                'success' => false,
                'message' => 'Pagamento não encontrado.'
            ], 404);
        }

        if ($payment->status !== 'Pago') {
            return response()->json([
                'success' => false,
                'message' => 'O recibo só está disponível para pagamentos confirmados.'
            ], 400);
        }

        $payment->load([
            'student.user',
            'student.course.faculty',
            'documentRequest.documentType'
        ]);

        // Gerar o recibo se ainda não existir
        if (empty($payment->receipt_path)) {
            app(\App\Services\PaymentReceiptService::class)
                ->generate($payment);

            $payment->refresh();
        }

        if (empty($payment->receipt_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Não foi possível gerar o recibo.'
            ], 500);
        }

        $file = Storage::disk('public')->path($payment->receipt_path);

        if (!file_exists($file)) {
            return response()->json([
                'success' => false,
                'message' => 'Recibo não encontrado.'
            ], 404);
        }

        return response()->download(
            $file,
            'RECIBO_' . $payment->reference . '.pdf'
        );

    }

    /**
     * RF11: avisa o estudante quando o administrador altera o estado de um pagamento.
     */
    private function notifyStatusChange(Payment $payment, ?string $previousStatus): void
    {
        if (!$payment->student || $previousStatus === $payment->status) {
            return;
        }

        [$title, $message] = match ($payment->status) {
            Payment::PAGO => ['Pagamento confirmado',
                'O pagamento da referência ' . $payment->reference . ' foi confirmado pela Secretaria. O recibo já pode ser descarregado.'],
            Payment::CANCELADO => ['Referência cancelada',
                'A referência de pagamento ' . $payment->reference . ' foi cancelada.'],
            Payment::EXPIRADO => ['Referência expirada',
                'A referência de pagamento ' . $payment->reference . ' expirou.'],
            default => ['Actualização do pagamento',
                'O pagamento da referência ' . $payment->reference . ' passou para o estado: ' . $payment->status . '.'],
        };

        NotificationService::notifyStudent($payment->student->user_id, $title, $message);
    }
}
