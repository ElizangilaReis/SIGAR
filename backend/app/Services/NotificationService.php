<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\SigarAvisoNotification;

/**
 * Centraliza as notificações do SIGAR.
 *
 * Canais implementados:
 *  - notificação interna (tabela notifications, visível no ícone do sino);
 *  - correio electrónico (estudantes, funcionários e administradores),
 *    quando activo nas configurações.
 *
 * SMS, WhatsApp e notificações push não estão implementados.
 */
class NotificationService
{
    public static function notifyUser(
        int $userId,
        string $title,
        string $message,
        bool $email = false
    ): void {
        Notification::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'read' => false,
        ]);

        if ($email) {
            self::sendEmail($userId, $title, $message);
        }
    }

    /**
     * Notifica o estudante pelo sistema e por correio electrónico.
     */
    public static function notifyStudent(
        int $userId,
        string $title,
        string $message
    ): void {
        self::notifyUser($userId, $title, $message, true);
    }

    public static function notifyEmployees(
        string $title,
        string $message
    ): void {
        User::where('role', 'employee')
            ->where('status', 'Activo')
            ->pluck('id')
            ->each(fn ($id) => self::notifyUser($id, $title, $message, true));
    }

    public static function notifyAdmins(
        string $title,
        string $message
    ): void {
        User::where('role', 'admin')
            ->where('status', 'Activo')
            ->pluck('id')
            ->each(fn ($id) => self::notifyUser($id, $title, $message, true));
    }

    /**
     * Notifica a equipa (funcionários e administradores), na plataforma e por email.
     */
    public static function notifyStaff(
        string $title,
        string $message
    ): void {
        self::notifyEmployees($title, $message);
        self::notifyAdmins($title, $message);
    }

    public static function emailEnabled(): bool
    {
        if (!config('sigar.notificacoes_email')) {
            return false;
        }

        $setting = Setting::first();

        // Sem configuração gravada, o valor por omissão é activo.
        return $setting ? (bool) $setting->notifications : true;
    }

    /**
     * Uma falha no envio do email não pode impedir a operação principal:
     * o erro é registado no log e a notificação interna mantém-se.
     */
    private static function sendEmail(int $userId, string $title, string $message): void
    {
        if (!self::emailEnabled()) {
            return;
        }

        $user = User::find($userId);

        if (!$user || empty($user->email)) {
            return;
        }

        try {
            $user->notify(new SigarAvisoNotification($title, $message));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
