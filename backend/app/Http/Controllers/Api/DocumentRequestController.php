<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDocumentRequestRequest;
use App\Http\Requests\UpdateDocumentRequestRequest;
use App\Http\Resources\DocumentRequestResource;
use App\Models\DocumentRequest;
use App\Models\Employee;
use App\Models\Payment;
use App\Models\Student;
use App\Services\DocumentGeneratorService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Services\NotificationService;

class DocumentRequestController extends Controller
{
    public function index(): JsonResponse
    {
        $requests = DocumentRequest::with([
            'student.user',
            'documentType',
            'employee.user',
            'payment'
        ])->latest()->get();

        return response()->json([
            'success' => true,
            'data' => DocumentRequestResource::collection($requests)
        ]);
    }

    public function store(StoreDocumentRequestRequest $request): JsonResponse
    {
        $student = Student::where('user_id', $request->user()->id)->first();

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Estudante não encontrado.'
            ], 404);
        }

        try {
            // Pedido e referência de pagamento são criados em conjunto:
            // se um falhar, nenhum fica registado.
            [$documentRequest, $payment] = DB::transaction(function () use ($request, $student) {

                $next = (int) DocumentRequest::max('id') + 1;

                $reference = 'DOC'
                    . Carbon::now()->format('Y')
                    . str_pad($next, 6, '0', STR_PAD_LEFT);

                $documentRequest = DocumentRequest::create([
                    'student_id'       => $student->id,
                    'document_type_id' => $request->document_type_id,
                    'reference'        => $reference,
                    'status'           => 'Pendente',
                    'observations'     => $request->observations,
                    'requested_at'     => now()
                ]);

                $documentRequest->load('documentType');

                $payment = Payment::create([
                    'student_id' => $student->id,
                    'document_request_id' => $documentRequest->id,
                    'amount' => $documentRequest->documentType->price,
                    'payment_method' => 'Referência',
                    'status' => Payment::PENDENTE,
                ]);

                return [$documentRequest, $payment];
            });

            $documentRequest->load([
                'student.user',
                'documentType',
                'employee.user',
                'payment'
            ]);

            NotificationService::notifyStaff(
                'Novo pedido de documento',
                'Foi registado um novo pedido de ' . $documentRequest->documentType->name
                    . ' (' . $documentRequest->reference . ').'
            );

            NotificationService::notifyStudent(
                $student->user_id,
                'Pedido registado',
                'O seu pedido de ' . $documentRequest->documentType->name
                    . ' foi registado com a referência ' . $documentRequest->reference
                    . '. Para dar seguimento, pague ' . number_format((float) $payment->amount, 2, ',', '.')
                    . ' Kz com a entidade ' . $payment->entity . ' e a referência ' . $payment->reference
                    . ' até ' . $payment->expiry_date->format('d/m/Y H:i') . '.'
            );

            return response()->json([
                'success' => true,
                'message' => 'Pedido criado com sucesso.',
                'request' => new DocumentRequestResource($documentRequest),
                'payment' => [
                    'id' => $payment->id,
                    'entity' => $payment->entity,
                    'reference' => $payment->reference,
                    'amount' => $payment->amount,
                    'status' => $payment->status,
                    'expiry_date' => $payment->expiry_date,
                ]
            ], 201);

        } catch (\Exception $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao criar pedido.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function show(DocumentRequest $documentRequest): JsonResponse
    {
        $documentRequest->load([
            'student.user',
            'documentType',
            'employee.user',
            'payment'
        ]);

        return response()->json([
            'success' => true,
            'data' => new DocumentRequestResource($documentRequest)
        ]);
    }

    /**
     * Estados que exigem o pagamento confirmado.
     */
    private const REQUER_PAGAMENTO = ['Em Processamento', 'Pronto', 'Entregue'];

    public function update(
        UpdateDocumentRequestRequest $request,
        DocumentRequest $documentRequest
    ): JsonResponse
    {
        $data = $request->validated();
        $previousStatus = $documentRequest->status;
        $newStatus = $data['status'];

        $documentRequest->loadMissing('payment');
        $payment = $documentRequest->payment;

        // Regras do fluxo: o pedido só avança depois de o pagamento estar confirmado.
        if (
            in_array($newStatus, self::REQUER_PAGAMENTO, true)
            && $newStatus !== $previousStatus
            && (!$payment || $payment->status !== Payment::PAGO)
        ) {
            return response()->json([
                'success' => false,
                'message' => 'O pedido só pode avançar depois de o pagamento estar confirmado.',
            ], 422);
        }

        if ($previousStatus === 'Entregue' && $newStatus !== 'Entregue') {
            return response()->json([
                'success' => false,
                'message' => 'Um pedido já entregue não pode mudar de estado.',
            ], 422);
        }

        if ($previousStatus === 'Cancelado' && $newStatus !== 'Cancelado') {
            return response()->json([
                'success' => false,
                'message' => 'Um pedido cancelado não pode ser reaberto. O estudante deve registar um novo pedido.',
            ], 422);
        }

        try {
            $employee = Employee::where('user_id', $request->user()->id)->first();

            $updateData = [
                'document_type_id' => $data['document_type_id'],
                'status' => $newStatus,
                'observations' => $data['observations'] ?? null,
            ];

            if ($employee) {
                $updateData['employee_id'] = $employee->id;
            }

            if ($newStatus === 'Pronto' && !$documentRequest->completed_at) {
                $updateData['completed_at'] = now();
            }

            if ($newStatus === 'Entregue' && !$documentRequest->delivered_at) {
                $updateData['delivered_at'] = now();
            }

            DB::transaction(function () use ($documentRequest, $updateData, $newStatus, $payment) {
                $documentRequest->update($updateData);

                // Ao cancelar o pedido, a referência ainda por pagar deixa de ser válida.
                if ($newStatus === 'Cancelado' && $payment && $payment->status === Payment::PENDENTE) {
                    $payment->update(['status' => Payment::CANCELADO]);
                }
            });

            $documentRequest->refresh();

            // O PDF é gerado apenas quando o pedido passa a "Pronto" (ou se ainda não existir).
            // Assim, o código de verificação de um documento já emitido não muda.
            if (
                $documentRequest->status === 'Pronto'
                && ($previousStatus !== 'Pronto' || !$documentRequest->pdf_path)
            ) {
                if ($documentRequest->pdf_path) {
                    Storage::disk('public')->delete($documentRequest->pdf_path);
                }

                app(DocumentGeneratorService::class)->generate($documentRequest);

                $documentRequest->refresh();
            }

            if ($documentRequest->student && $previousStatus !== $documentRequest->status) {
                $docName = $documentRequest->documentType->name;

                [$title, $message] = match ($documentRequest->status) {
                    'Em Processamento' => ['Pedido em processamento',
                        "O seu pedido {$documentRequest->reference} ({$docName}) está a ser tratado pela Secretaria Académica."],
                    'Pronto' => ['Documento disponível',
                        "O documento {$docName} foi emitido e já está disponível em Meus Documentos."],
                    'Entregue' => ['Documento entregue',
                        "O documento {$docName} foi marcado como entregue."],
                    'Cancelado' => ['Pedido cancelado',
                        "O seu pedido {$documentRequest->reference} ({$docName}) foi cancelado."
                            . ($documentRequest->observations ? ' Motivo: ' . $documentRequest->observations : '')],
                    default => ['Actualização do pedido',
                        "O seu pedido {$documentRequest->reference} foi actualizado para o estado: {$documentRequest->status}."],
                };

                NotificationService::notifyStudent($documentRequest->student->user_id, $title, $message);

                // Os administradores acompanham também a evolução dos pedidos.
                NotificationService::notifyAdmins(
                    "Pedido {$documentRequest->reference}: {$documentRequest->status}",
                    "O pedido {$documentRequest->reference} ({$docName}) de "
                        . ($documentRequest->student?->user?->name ?? 'estudante')
                        . " passou para o estado: {$documentRequest->status}."
                );
            }

            $documentRequest->load([
                'student.user',
                'documentType',
                'employee.user',
                'payment'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Pedido actualizado com sucesso.',
                'data' => new DocumentRequestResource($documentRequest)
            ]);

        } catch (\Exception $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao actualizar pedido.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function destroy(DocumentRequest $documentRequest): JsonResponse
    {
        try {
            if ($documentRequest->pdf_path) {
                Storage::disk('public')->delete($documentRequest->pdf_path);
            }

            $documentRequest->delete();

            return response()->json([
                'success' => true,
                'message' => 'Pedido removido com sucesso.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao remover pedido.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function myRequests(Request $request): JsonResponse
    {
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

        $requests = DocumentRequest::with([
            'documentType',
            'employee.user',
            'payment'
        ])
        ->where('student_id', $student->id)
        ->latest()
        ->get();

        return response()->json([
            'success' => true,
            'data' => $requests
        ]);
    }

    public function myDocuments(Request $request): JsonResponse
    {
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

        $documents = DocumentRequest::with('documentType')
            ->where('student_id', $student->id)
            ->whereIn('status', ['Pronto', 'Entregue'])
            ->latest()
            ->get()
            ->map(function ($document) {

                return [
                    'id' => $document->id,
                    'reference' => $document->reference,
                    'status' => $document->status,
                    'issued_at' => $document->issued_at,
                    'document_type' => [
                        'name' => $document->documentType->name
                    ],
                    'can_view' => !empty($document->pdf_path),
                ];

            });

        return response()->json([
            'success' => true,
            'data' => $documents
        ]);
    }

    public function viewDocument(
        Request $request,
        DocumentRequest $documentRequest
    ) {

        if (
            $documentRequest->student->user_id
            !== $request->user()->id
        ) {

            abort(403);

        }

        if (
            !$documentRequest->pdf_path
            || !Storage::disk('public')->exists($documentRequest->pdf_path)
        ) {
            abort(404);
        }

        return response()->file(
            Storage::disk('public')->path($documentRequest->pdf_path)
        );

    }

   public function downloadDocument(Request $request, DocumentRequest $documentRequest)
    {
        if ($documentRequest->student->user_id !== $request->user()->id) {
            abort(403);
        }

        if (!$documentRequest->pdf_path) {
            return response()->json([
                'success' => false,
                'message' => 'Documento ainda não foi gerado.'
            ], 404);
        }

        $file = Storage::disk('public')->path($documentRequest->pdf_path);

        if (!file_exists($file)) {
            return response()->json([
                'success' => false,
                'message' => 'Ficheiro não encontrado.'
            ], 404);
        }

        return response()->download(
            $file,
            $documentRequest->reference . '.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }

    public function employeeRequests(): JsonResponse
    {
        Payment::expireOverdue();

        $requests = DocumentRequest::with([
            'student.user',
            'documentType',
            'employee.user',
            'payment'
        ])
        // O funcionário só recebe pedidos já pagos (Em Processamento em diante);
        // os pedidos Pendentes ainda aguardam o pagamento do estudante.
        ->where('status', '!=', 'Pendente')
        ->latest()
        ->get();

        return response()->json([
            'success' => true,
            'data' => DocumentRequestResource::collection($requests)
        ]);
    }

    public function readyDocuments(): JsonResponse
    {
        $requests = DocumentRequest::with([
            'student.user',
            'documentType',
            'employee.user',
            'payment'
        ])
        ->where('status', 'Pronto')
        ->latest()
        ->get();

        return response()->json([
            'success' => true,
            'data' => DocumentRequestResource::collection($requests)
        ]);
    }

    public function regenerate(DocumentRequest $documentRequest): JsonResponse
    {
        if ($documentRequest->pdf_path) {
            Storage::disk('public')->delete($documentRequest->pdf_path);
        }

        app(DocumentGeneratorService::class)
            ->generate($documentRequest);

        $documentRequest->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Documento regenerado com sucesso.',
            'data' => new DocumentRequestResource($documentRequest)
        ]);
    }
}