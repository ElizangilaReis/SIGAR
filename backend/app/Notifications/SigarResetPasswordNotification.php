<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class SigarResetPasswordNotification extends ResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        $frontend = rtrim(config('app.frontend_url'), '/');
        $url = $frontend . '/reset-password?token=' . urlencode($this->token)
            . '&email=' . urlencode($notifiable->getEmailForPasswordReset());

        return (new MailMessage)
            ->subject('SIGAR — Recuperação de palavra-passe')
            ->greeting('Olá!')
            ->line('Recebemos um pedido para redefinir a palavra-passe da sua conta SIGAR.')
            ->action('Redefinir palavra-passe', $url)
            ->line('Se não solicitou esta alteração, ignore esta mensagem.');
    }
}
