<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [

        'reference',

        'entity',

        'document_request_id',

        'student_id',

        'amount',

        'payment_method',

        'status',

        'expiry_date',

        'payment_date',

        'receipt_path',

        'verification_code',

        'receipt_hash',

        'transaction_id',

        'notes',
    ];

    public const PENDENTE = 'Pendente';
    public const PAGO = 'Pago';
    public const EXPIRADO = 'Expirado';
    public const CANCELADO = 'Cancelado';

    protected $casts = [

        'payment_date' => 'datetime',

        'expiry_date' => 'datetime',

        'amount' => 'decimal:2',

    ];

    /**
     * Uma referência pendente cujo prazo terminou já não pode ser paga.
     */
    public function isOverdue(): bool
    {
        return $this->status === self::PENDENTE
            && $this->expiry_date !== null
            && $this->expiry_date->isPast();
    }

    /**
     * Marca como expiradas as referências pendentes fora do prazo.
     * Devolve o número de pagamentos actualizados.
     */
    public static function expireOverdue(): int
    {
        $overdue = static::with('student')
            ->where('status', self::PENDENTE)
            ->whereNotNull('expiry_date')
            ->where('expiry_date', '<', now())
            ->get();

        foreach ($overdue as $payment) {
            $payment->update(['status' => self::EXPIRADO]);

            // RF11: o estudante é avisado da alteração do estado do pagamento.
            if ($payment->student) {
                \App\Services\NotificationService::notifyStudent(
                    $payment->student->user_id,
                    'Referência expirada',
                    'A referência de pagamento ' . $payment->reference
                        . ' expirou sem pagamento. Para obter o documento, registe um novo pedido.'
                );
            }
        }

        return $overdue->count();
    }

    /**
     * Pedido associado.
     */
    public function documentRequest()
    {
        return $this->belongsTo(DocumentRequest::class);
    }

    /**
     * Estudante.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Gerar referência automaticamente.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($payment) {

            // Formato inspirado nas referências Multicaixa:
            // entidade (5 dígitos) + referência (9 dígitos) + montante.
            if (!$payment->entity) {
                $payment->entity = (string) config('sigar.entidade_pagamento');
            }

            if (!$payment->reference) {

                do {
                    $reference = (string) random_int(100000000, 999999999);
                } while (self::where('reference', $reference)->exists());

                $payment->reference = $reference;
            }

            if (!$payment->expiry_date) {
                $payment->expiry_date = now()->addDays(
                    (int) config('sigar.validade_referencia_dias', 3)
                );
            }

        });
    }
}