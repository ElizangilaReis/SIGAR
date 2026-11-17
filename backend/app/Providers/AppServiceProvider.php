<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Registar serviços da aplicação.
     */
    public function register(): void
    {
        //
    }

    /**
     * Inicializar serviços da aplicação.
     */
    public function boot(): void
    {
        /*
        |--------------------------------------------------------------------------
        | SIGAR - Recuperação de palavra-passe
        |--------------------------------------------------------------------------
        | Gerar uma ligação para o frontend React.
        | A porta é configurada através de FRONTEND_URL no .env.
        */

        ResetPassword::createUrlUsing(function ($user, string $token) {

            $frontendUrl = rtrim(
                config('app.frontend_url', 'http://localhost:5173'),
                '/'
            );

            return $frontendUrl . '/reset-password?' . http_build_query([
                'token' => $token,
                'email' => $user->email,
            ]);
        });

        /*
        |--------------------------------------------------------------------------
        | SIGAR - Personalização do email de recuperação
        |--------------------------------------------------------------------------
        | Enviar a mensagem em português, com identificação do SIGAR.
        */

        ResetPassword::toMailUsing(function ($user, string $token) {

            $frontendUrl = rtrim(
                config('app.frontend_url', 'http://localhost:5173'),
                '/'
            );

            $resetUrl = $frontendUrl . '/reset-password?' . http_build_query([
                'token' => $token,
                'email' => $user->email,
            ]);

            return (new MailMessage)
                ->subject('SIGAR - Recuperação de Palavra-passe')
                ->greeting('Olá, ' . $user->name . '!')
                ->line(
                    'Recebemos um pedido para redefinir a palavra-passe da sua conta no SIGAR.'
                )
                ->line(
                    'Para continuar, clique no botão abaixo:'
                )
                ->action(
                    'Redefinir Palavra-passe',
                    $resetUrl
                )
                ->line(
                    'Esta ligação expira em 60 minutos.'
                )
                ->line(
                    'Se não solicitou esta alteração, pode ignorar este email. A sua palavra-passe actual continuará válida.'
                )
                ->salutation(
                    'SIGAR - Serviços Académicos'
                );
        });
    }
}
