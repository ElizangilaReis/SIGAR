<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;

class PasswordRecoveryController extends Controller
{
    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ], [
            'email.required' => 'Introduza o email associado à sua conta.',
            'email.email' => 'Introduza um email válido.',
        ]);

        // Não revelar se o email está registado.
        // Password::sendResetLink usa o broker configurado em config/auth.php.
        // A classe User deve implementar CanResetPassword (Authenticatable já o faz).
        $user = User::where('email', $data['email'])->first();
        if ($user && $user->status === 'Activo') {
            try {
                Password::broker('users')->sendResetLink(['email' => $data['email']]);
            } catch (\Throwable $e) {
                report($e);
                return response()->json([
                    'success' => false,
                    'message' => 'Não foi possível processar a recuperação neste momento. Tente novamente mais tarde.',
                ], 503);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Se existir uma conta activa com este email, receberá instruções de recuperação.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)->letters()->numbers()],
        ], [
            'token.required' => 'A ligação de recuperação é inválida.',
            'email.required' => 'Introduza o email.',
            'password.confirmed' => 'A confirmação da palavra-passe não corresponde.',
        ]);

        $status = Password::broker('users')->reset($data, function (User $user, string $password) {
            $user->forceFill([
                'password' => Hash::make($password),
                'remember_token' => Str::random(60),
            ])->save();
            // Invalida todas as sessões Sanctum, incluindo as anteriores.
            $user->tokens()->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => 'A ligação de recuperação é inválida, expirou ou já foi utilizada.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Palavra-passe redefinida com sucesso. Já pode iniciar sessão.',
        ]);
    }
}
