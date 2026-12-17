<?php

namespace App\Services;

use App\Models\DocumentRequest;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class DocumentGeneratorService
{
    public function generate(DocumentRequest $documentRequest): string
    {
    $documentRequest->load([
    'student.user',
    'student.course.faculty',
    'student.grades',
    'documentType'
    ]);

    $verificationCode = strtoupper(Str::random(10));

    $verificationUrl = rtrim(config('sigar.url_publica'), '/') . '/verificar/' . $verificationCode;

    $qrCode = base64_encode(
        QrCode::format('svg')->size(180)->margin(1)->generate($verificationUrl)
    );

    $data = app(DocumentDataService::class)
        ->getData($documentRequest);

    $template = $this->resolveTemplate(
        $documentRequest->documentType->code
    );

    $pdf = Pdf::loadView($template, array_merge($data, [
        'documentRequest' => $documentRequest,
        'verificationCode' => $verificationCode,
        'verificationUrl' => $verificationUrl,
        'qrCode' => $qrCode,
        'title' => $documentRequest->documentType->name,
        'issuedAt' => now(),
    ]))->setPaper('a4');

    $path = 'documents/' . $documentRequest->reference . '.pdf';

    $output = $pdf->output();

    Storage::disk('public')->put($path, $output);

    DocumentRequest::where('id', $documentRequest->id)->update([
        'pdf_path' => $path,
        'verification_code' => $verificationCode,
        'document_hash' => hash('sha256', $output),
        'issued_at' => now(),
    ]);

    return $path;

    }

    private function resolveTemplate(string $code): string
    {
        return match ($code) {

            'DEC_MAT' =>
                'documents.declarations.enrollment',

            'DEC_FREQ' =>
                'documents.declarations.attendance',

            'HIST' =>
                'documents.transcripts.academic_record',

            'CERT_NOTAS' =>
                'documents.certificates.grades',

            'PROG_DISC' =>
                'documents.programs.course_program',

            'CERT_CONC' =>
                'documents.certificates.completion',

            'DIPLOMA' =>
                'documents.certificates.diploma',

            'CARTAO2V' =>
                'documents.certificates.student_card_duplicate',

            'CARTA_REC' =>
                'documents.declarations.recommendation',

            'EQUIV' =>
                'documents.declarations.equivalence',

            default =>
                'documents.declarations.enrollment',
        };
    }
}
