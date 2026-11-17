<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Aviso enviado por correio electrónico ao utilizador sempre que o SIGAR
 * regista uma alteração relevante (pedido, pagamento ou documento).
 */
class SigarAvisoNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $titulo,
        public string $mensagem,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $frontend = rtrim((string) config('app.frontend_url'), '/');

        return (new MailMessage)
            ->subject('SIGAR - ' . $this->titulo)
            ->greeting('Olá, ' . $notifiable->name . '!')
            ->line($this->mensagem)
            ->action('Abrir o SIGAR', $frontend . '/login')
            ->line('Esta mensagem foi enviada automaticamente. Não é necessário responder.')
            ->salutation('SIGAR - Serviços Académicos');
    }
}
