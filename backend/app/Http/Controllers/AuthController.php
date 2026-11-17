<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $login = trim($data['login']);
        $user = Student::with('user')->where('student_number', $login)->first()?->user;

        if (!$user) {
            $user = Employee::with('user')->where('employee_number', $login)->first()?->user;
        }

        if (!$user) {
            $user = User::where('email', $login)->where('role', 'admin')->first();
        }

        if (!$user || !Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciais inválidas. Verifique o identificador e a palavra-passe.',
            ], 401);
        }

        if ($user->status !== 'Activo') {
            return response()->json([
                'success' => false,
                'message' => 'A sua conta está inactiva. Contacte a administração.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'message' => 'Sessão iniciada com sucesso.',
            'user' => $user,
            'token' => $user->createToken('api-token')->plainTextToken,
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
        ], [
            'current_password.required' => 'Introduza a palavra-passe actual.',
            'password.required' => 'Introduza a nova palavra-passe.',
            'password.confirmed' => 'A confirmação da palavra-passe não corresponde.',
            'password.min' => 'A nova palavra-passe deve ter pelo menos 8 caracteres.',
        ]);

        $user = $request->user();

        if (!Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'A palavra-passe actual está incorrecta.',
                'errors' => ['current_password' => ['A palavra-passe actual está incorrecta.']],
            ], 422);
        }

        if (Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'A nova palavra-passe deve ser diferente da actual.',
                'errors' => ['password' => ['Escolha uma palavra-passe diferente da actual.']],
            ], 422);
        }

        $user->forceFill(['password' => Hash::make($data['password'])])->save();
        // Revoga os outros tokens. O token da sessão actual continua válido.
        $currentTokenId = $user->currentAccessToken()?->id;
        $user->tokens()->when($currentTokenId, fn ($query) => $query->where('id', '!=', $currentTokenId))->delete();

        return response()->json([
            'success' => true,
            'message' => 'Palavra-passe alterada com sucesso.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'success' => true,
            'message' => 'Sessão terminada com sucesso.',
        ]);
    }
}
