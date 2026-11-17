
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PasswordRecoveryController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\PositionController;
use App\Http\Controllers\VerificationController;

use App\Http\Controllers\Api\DocumentTypeController;
use App\Http\Controllers\Api\DocumentRequestController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\StudentDashboardController;
use App\Http\Controllers\Api\EmployeeDashboardController;
use App\Http\Controllers\Api\NotificationController;

/*
|--------------------------------------------------------------------------
| ROTAS PÚBLICAS
|--------------------------------------------------------------------------
| Estas rotas não exigem autenticação.
*/

// Login
Route::post(
    '/login',
    [AuthController::class, 'login']
)->middleware('throttle:10,1');

// Solicitar recuperação de palavra-passe
Route::post(
    '/forgot-password',
    [PasswordRecoveryController::class, 'forgotPassword']
)->middleware('throttle:5,1');

// Redefinir palavra-passe através do token recebido por email
Route::post(
    '/reset-password',
    [PasswordRecoveryController::class, 'resetPassword']
);

// Verificação por código acessível sem iniciar sessão.
Route::get('/verificar/{codigo}', [VerificationController::class, 'verify']);
Route::get('/verificar-recibo/{codigo}', [VerificationController::class, 'verifyReceipt']);

/*
|--------------------------------------------------------------------------
| ROTAS PROTEGIDAS - SANCTUM
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | AUTENTICAÇÃO E CONTA
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/user',
        fn (Request $request) => $request->user()
    );

    Route::post(
        '/logout',
        [AuthController::class, 'logout']
    );

    // Alterar palavra-passe do utilizador autenticado
    Route::put(
        '/change-password',
        [AuthController::class, 'changePassword']
    );

    // Operações administrativas: bloqueadas no servidor por perfil.
    Route::middleware('role:admin')->group(function () {
    /*
    |--------------------------------------------------------------------------
    | ESTUDANTES
    |--------------------------------------------------------------------------
    */

    Route::patch(
        '/students/{student}/status',
        [StudentController::class, 'changeStatus']
    );

    Route::apiResource(
        'students',
        StudentController::class
    );

    /*
    |--------------------------------------------------------------------------
    | FACULDADES E CURSOS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'faculties',
        FacultyController::class
    );

    Route::apiResource(
        'courses',
        CourseController::class
    );

    /*
    |--------------------------------------------------------------------------
    | FUNCIONÁRIOS
    |--------------------------------------------------------------------------
    */

    Route::patch(
        '/employees/{employee}/status',
        [EmployeeController::class, 'changeStatus']
    );

    Route::apiResource(
        'employees',
        EmployeeController::class
    );

    /*
    |--------------------------------------------------------------------------
    | DEPARTAMENTOS E CARGOS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'departments',
        DepartmentController::class
    );

    Route::apiResource(
        'positions',
        PositionController::class
    );

    /*
    |--------------------------------------------------------------------------
    | TIPOS DE DOCUMENTOS
    |--------------------------------------------------------------------------
    */

    Route::patch(
        '/document-types/{documentType}/status',
        [DocumentTypeController::class, 'changeStatus']
    );

    Route::apiResource(
        'document-types',
        DocumentTypeController::class
    );

    /*
    |--------------------------------------------------------------------------
    | PEDIDOS DE DOCUMENTOS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'document-requests',
        DocumentRequestController::class
    )->except(['store']);

    // Regenerar documento
    Route::post(
        '/admin/documents/{documentRequest}/regenerate',
        [DocumentRequestController::class, 'regenerate']
    );

    /*
    |--------------------------------------------------------------------------
    | PAGAMENTOS
    |--------------------------------------------------------------------------
    */

    Route::patch(
        '/payments/{payment}/status',
        [PaymentController::class, 'changeStatus']
    );

    Route::apiResource(
        'payments',
        PaymentController::class
    );

    /*
    |--------------------------------------------------------------------------
    | RELATÓRIOS
    |--------------------------------------------------------------------------
    */

    Route::prefix('reports')->group(function () {

        // Dashboard e gráficos
        Route::get(
            '/dashboard',
            [ReportController::class, 'dashboard']
        );

        Route::get(
            '/charts',
            [ReportController::class, 'charts']
        );

        // Relatórios
        Route::get(
            '/students',
            [ReportController::class, 'students']
        );

        Route::get(
            '/employees',
            [ReportController::class, 'employees']
        );

        Route::get(
            '/document-requests',
            [ReportController::class, 'documentRequests']
        );

        Route::get(
            '/payments',
            [ReportController::class, 'payments']
        );

        // Exportações PDF
        Route::get(
            '/students/pdf',
            [ReportController::class, 'studentsPdf']
        );

        Route::get(
            '/employees/pdf',
            [ReportController::class, 'employeesPdf']
        );

        Route::get(
            '/payments/pdf',
            [ReportController::class, 'paymentsPdf']
        );

        // Exportações Excel
        Route::get(
            '/students/excel',
            [ReportController::class, 'studentsExcel']
        );

        Route::get(
            '/employees/excel',
            [ReportController::class, 'employeesExcel']
        );

        Route::get(
            '/payments/excel',
            [ReportController::class, 'paymentsExcel']
        );
    });

    /*
    |--------------------------------------------------------------------------
    | CONFIGURAÇÕES DO SISTEMA
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/settings',
        [SettingController::class, 'index']
    );

    Route::put(
        '/settings',
        [SettingController::class, 'update']
    );

    Route::post(
        '/settings/logo',
        [SettingController::class, 'uploadLogo']
    );

    Route::get(
        '/settings/backup',
        [SettingController::class, 'backup']
    );

    });

    // Operações exclusivas do estudante.
    Route::middleware('role:student')->group(function () {
    Route::post('/document-requests', [DocumentRequestController::class, 'store']);

    /*
    |--------------------------------------------------------------------------
    | ÁREA DO ESTUDANTE
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/student/dashboard',
        [StudentDashboardController::class, 'index']
    );

    // Pedidos
    Route::get(
        '/student/requests',
        [DocumentRequestController::class, 'myRequests']
    );

    // Pagamentos
    Route::get(
        '/student/payments',
        [PaymentController::class, 'myPayments']
    );

    Route::post(
        '/student/payments/{payment}/confirm',
        [PaymentController::class, 'confirmPayment']
    );

    Route::get(
        '/student/payments/{payment}/receipt',
        [PaymentController::class, 'downloadReceipt']
    );

    // Tipos de documentos disponíveis
    Route::get(
        '/student/document-types',
        [DocumentTypeController::class, 'active']
    );

    // Perfil
    Route::get(
        '/student/profile',
        [StudentController::class, 'myProfile']
    );

    // Notificações do estudante
    Route::get(
        '/student/notifications',
        [NotificationController::class, 'index']
    );

    Route::patch(
        '/student/notifications/{notification}/read',
        [NotificationController::class, 'markAsRead']
    );

    // Documentos do estudante
    Route::get(
        '/student/documents',
        [DocumentRequestController::class, 'myDocuments']
    );

    Route::get(
        '/student/documents/{documentRequest}/view',
        [DocumentRequestController::class, 'viewDocument']
    );

    Route::get(
        '/student/documents/{documentRequest}/download',
        [DocumentRequestController::class, 'downloadDocument']
    );

    });

    /*
    |--------------------------------------------------------------------------
    | NOTIFICAÇÕES GERAIS
    |--------------------------------------------------------------------------
    | Disponíveis para estudante, funcionário e administrador.
    */

    Route::get(
        '/notifications',
        [NotificationController::class, 'index']
    );

    Route::get(
        '/notifications/unread-count',
        [NotificationController::class, 'unreadCount']
    );

    Route::patch(
        '/notifications/read-all',
        [NotificationController::class, 'markAllAsRead']
    );

    Route::patch(
        '/notifications/{notification}/read',
        [NotificationController::class, 'markAsRead']
    );

    // Exportações de pedidos: usadas pelo administrador e pelo funcionário.
    Route::middleware('role:admin,employee')->group(function () {
        Route::get('/reports/document-requests/pdf', [ReportController::class, 'documentRequestsPdf']);
        Route::get('/reports/document-requests/excel', [ReportController::class, 'documentRequestsExcel']);
    });

    /*
    |--------------------------------------------------------------------------
    | ÁREA DO FUNCIONÁRIO
    |--------------------------------------------------------------------------
    */

    Route::prefix('employee')->middleware('role:employee')->group(function () {

        // Dashboard
        Route::get(
            '/dashboard',
            [EmployeeDashboardController::class, 'index']
        );

        // Perfil
        Route::get(
            '/profile',
            [EmployeeController::class, 'myProfile']
        );

        Route::put(
            '/profile',
            [EmployeeController::class, 'updateMyProfile']
        );

        // Pedidos de documentos
        Route::get(
            '/requests',
            [DocumentRequestController::class, 'employeeRequests']
        );

        Route::get(
            '/requests/{documentRequest}',
            [DocumentRequestController::class, 'show']
        );

        Route::put(
            '/requests/{documentRequest}',
            [DocumentRequestController::class, 'update']
        );

        // Pagamentos
        Route::get(
            '/payments',
            [PaymentController::class, 'employeePayments']
        );

        // Documentos prontos
        Route::get(
            '/documents/ready',
            [DocumentRequestController::class, 'readyDocuments']
        );
    });
});
