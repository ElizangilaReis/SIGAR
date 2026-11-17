<?php

namespace Tests\Feature;

use App\Models\DocumentRequest;
use App\Models\DocumentType;
use App\Models\Employee;
use App\Models\Notification as SigarNotification;
use App\Models\Payment;
use App\Models\Student;
use App\Models\User;
use App\Notifications\SigarAvisoNotification;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Testes funcionais automatizados do SIGAR.
 * Cada teste corresponde a um caso de teste (CT) documentado no Capítulo III.
 *
 * Execução: php artisan test --filter=SigarFluxoTest
 */
class SigarFluxoTest extends TestCase
{
    use RefreshDatabase;

    private const ESTUDANTE = ['login' => 'EST202600001', 'password' => '005566778LA041'];
    private const ESTUDANTE_2 = ['login' => 'EST202600002', 'password' => '009988776LA032'];
    private const FUNCIONARIO = ['login' => 'EMP202600001', 'password' => '001122334LA045'];
    private const ADMIN = ['login' => 'admin@sigar.ao', 'password' => 'Admin@2026'];

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');
        Notification::fake();
    }

    private function token(array $credenciais): string
    {
        $this->app['auth']->forgetGuards();
        $this->withoutToken();

        return $this->postJson('/api/login', $credenciais)->assertOk()->json('token');
    }

    /**
     * Cada pedido HTTP do teste é feito com o token do utilizador indicado.
     * O guard é reiniciado para não reutilizar o utilizador do pedido anterior.
     */
    private function como(array $credenciais): static
    {
        $token = $this->token($credenciais);
        $this->app['auth']->forgetGuards();

        return $this->withToken($token);
    }

    private function anonimo(): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withoutToken();
    }

    private function criarPedido(string $codigo = 'DEC_MAT'): array
    {
        $tipo = DocumentType::where('code', $codigo)->firstOrFail();

        return $this->como(self::ESTUDANTE)
            ->postJson('/api/document-requests', ['document_type_id' => $tipo->id])
            ->assertCreated()
            ->json();
    }

    // CT01 — RF01
    public function test_ct01_autenticacao_com_numero_de_estudante_e_palavra_passe_inicial(): void
    {
        $this->postJson('/api/login', self::ESTUDANTE)
            ->assertOk()
            ->assertJsonPath('user.role', 'student')
            ->assertJsonStructure(['token']);

        $this->postJson('/api/login', self::FUNCIONARIO)->assertOk()->assertJsonPath('user.role', 'employee');
        $this->postJson('/api/login', self::ADMIN)->assertOk()->assertJsonPath('user.role', 'admin');
    }

    // CT02 — RF01
    public function test_ct02_autenticacao_recusada_com_credenciais_invalidas_ou_conta_inactiva(): void
    {
        $this->postJson('/api/login', ['login' => 'EST202600001', 'password' => 'errada'])
            ->assertStatus(401);

        User::where('email', 'estudante@sigar.ao')->update(['status' => 'Inactivo']);

        $this->postJson('/api/login', self::ESTUDANTE)->assertStatus(403);
    }

    // CT03 — RF02
    public function test_ct03_recuperacao_e_alteracao_da_palavra_passe(): void
    {
        $user = User::where('email', 'estudante@sigar.ao')->first();

        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function ($n) use (&$token) {
            $token = $n->token;
            return true;
        });

        $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'NovaSenha2026',
            'password_confirmation' => 'NovaSenha2026',
        ])->assertOk();

        $this->postJson('/api/login', ['login' => 'EST202600001', 'password' => 'NovaSenha2026'])->assertOk();
    }

    // CT04 — RF04
    public function test_ct04_consulta_dos_tipos_de_documentos_activos(): void
    {
        DocumentType::where('code', 'DIPLOMA')->update(['active' => false]);

        $resposta = $this->como(self::ESTUDANTE)->getJson('/api/student/document-types')->assertOk();

        $codigos = collect($resposta->json('data'))->pluck('code');
        $this->assertCount(9, $codigos);
        $this->assertNotContains('DIPLOMA', $codigos);
        $this->assertArrayHasKey('price', $resposta->json('data.0'));
        $this->assertArrayHasKey('processing_days', $resposta->json('data.0'));
    }

    // CT05 — RF03, RF05
    public function test_ct05_solicitacao_gera_pedido_e_referencia_de_pagamento(): void
    {
        $resposta = $this->criarPedido();

        $this->assertSame('Pendente', $resposta['request']['status']);
        $this->assertMatchesRegularExpression('/^DOC\d{10}$/', $resposta['request']['reference']);
        $this->assertMatchesRegularExpression('/^\d{9}$/', $resposta['payment']['reference']);
        $this->assertSame('10101', $resposta['payment']['entity']);
        $this->assertSame('Pendente', $resposta['payment']['status']);
        $this->assertEquals(2500, (float) $resposta['payment']['amount']);

        $pagamento = Payment::find($resposta['payment']['id']);
        $this->assertEqualsWithDelta(3 * 24 * 60, now()->diffInMinutes($pagamento->expiry_date), 2);
    }

    // CT06 — RF03
    public function test_ct06_tipo_de_documento_inactivo_e_rejeitado(): void
    {
        $tipo = DocumentType::where('code', 'DIPLOMA')->first();
        $tipo->update(['active' => false]);

        $this->como(self::ESTUDANTE)
            ->postJson('/api/document-requests', ['document_type_id' => $tipo->id])
            ->assertStatus(422);

        $this->assertSame(0, DocumentRequest::count());
    }

    // CT07 — RF06, RF11
    public function test_ct07_confirmacao_simulada_do_pagamento(): void
    {
        $resposta = $this->criarPedido();
        $pagamentoId = $resposta['payment']['id'];

        $this->como(self::ESTUDANTE)
            ->postJson("/api/student/payments/{$pagamentoId}/confirm")
            ->assertOk();

        $pagamento = Payment::find($pagamentoId);
        $this->assertSame('Pago', $pagamento->status);
        $this->assertNotNull($pagamento->payment_date);
        $this->assertSame('Em Processamento', $pagamento->documentRequest->status);

        $estudante = User::where('email', 'estudante@sigar.ao')->first();
        $funcionario = User::where('email', 'funcionario@sigar.ao')->first();

        $this->assertTrue(SigarNotification::where('user_id', $estudante->id)->where('title', 'Pagamento confirmado')->exists());
        $this->assertTrue(SigarNotification::where('user_id', $funcionario->id)->where('title', 'Pagamento confirmado')->exists());
        Notification::assertSentTo($estudante, SigarAvisoNotification::class);
    }

    // CT08 — RF06
    public function test_ct08_referencia_expirada_nao_pode_ser_confirmada(): void
    {
        $resposta = $this->criarPedido();
        $pagamento = Payment::find($resposta['payment']['id']);
        $pagamento->update(['expiry_date' => now()->subMinute()]);

        $this->como(self::ESTUDANTE)
            ->postJson("/api/student/payments/{$pagamento->id}/confirm")
            ->assertStatus(422);

        $this->assertSame('Expirado', $pagamento->fresh()->status);
        $this->assertSame('Pendente', $pagamento->documentRequest->fresh()->status);
    }

    // CT09 — RF13
    public function test_ct09_pedido_nao_avanca_sem_pagamento_confirmado(): void
    {
        $resposta = $this->criarPedido();
        $pedido = DocumentRequest::find($resposta['request']['id']);

        $this->como(self::FUNCIONARIO)
            ->putJson("/api/employee/requests/{$pedido->id}", [
                'document_type_id' => $pedido->document_type_id,
                'status' => 'Pronto',
            ])
            ->assertStatus(422);

        $this->assertSame('Pendente', $pedido->fresh()->status);
        $this->assertNull($pedido->fresh()->pdf_path);
    }

    // CT10 — RF08, RF09, RF13
    public function test_ct10_emissao_do_documento_e_download_pelo_estudante(): void
    {
        $resposta = $this->criarPedido();
        $this->como(self::ESTUDANTE)->postJson("/api/student/payments/{$resposta['payment']['id']}/confirm")->assertOk();
        $pedido = DocumentRequest::find($resposta['request']['id']);

        $this->como(self::FUNCIONARIO)
            ->putJson("/api/employee/requests/{$pedido->id}", [
                'document_type_id' => $pedido->document_type_id,
                'status' => 'Pronto',
            ])
            ->assertOk();

        $pedido->refresh();
        $this->assertSame('Pronto', $pedido->status);
        $this->assertNotNull($pedido->verification_code);
        $this->assertSame(64, strlen($pedido->document_hash));
        Storage::disk('public')->assertExists($pedido->pdf_path);

        $this->como(self::ESTUDANTE)
            ->get("/api/student/documents/{$pedido->id}/download")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Outro estudante não pode descarregar o documento.
        $this->como(self::ESTUDANTE_2)
            ->get("/api/student/documents/{$pedido->id}/download")
            ->assertForbidden();

        // Guardar de novo no estado "Pronto" não altera o código já impresso.
        $codigo = $pedido->verification_code;
        $this->como(self::FUNCIONARIO)
            ->putJson("/api/employee/requests/{$pedido->id}", [
                'document_type_id' => $pedido->document_type_id,
                'status' => 'Pronto',
                'observations' => 'Revisto',
            ])
            ->assertOk();
        $this->assertSame($codigo, $pedido->fresh()->verification_code);
    }

    // CT11 — RF09
    public function test_ct11_validacao_publica_da_autenticidade(): void
    {
        $resposta = $this->criarPedido();
        $this->como(self::ESTUDANTE)->postJson("/api/student/payments/{$resposta['payment']['id']}/confirm");
        $pedido = DocumentRequest::find($resposta['request']['id']);
        $this->como(self::FUNCIONARIO)->putJson("/api/employee/requests/{$pedido->id}", [
            'document_type_id' => $pedido->document_type_id,
            'status' => 'Pronto',
        ])->assertOk();
        $codigo = $pedido->fresh()->verification_code;

        $this->anonimo()->getJson("/api/verificar/{$codigo}")
            ->assertOk()
            ->assertJsonPath('valid', true)
            ->assertJsonPath('data.reference', $pedido->reference);

        $this->getJson('/api/verificar/CODIGOFALSO')->assertNotFound()->assertJsonPath('valid', false);

        $this->get("/verificar/{$codigo}")->assertOk()->assertSee('Documento Verificado');
        $this->get('/verificar/CODIGOFALSO')->assertNotFound();
    }

    // CT12 — RF10
    public function test_ct12_recibo_digital_do_pagamento_confirmado(): void
    {
        $resposta = $this->criarPedido();
        $pagamentoId = $resposta['payment']['id'];

        $this->como(self::ESTUDANTE)
            ->getJson("/api/student/payments/{$pagamentoId}/receipt")
            ->assertStatus(400);

        $this->como(self::ESTUDANTE)->postJson("/api/student/payments/{$pagamentoId}/confirm")->assertOk();

        $this->como(self::ESTUDANTE)
            ->get("/api/student/payments/{$pagamentoId}/receipt")
            ->assertOk();

        $pagamento = Payment::find($pagamentoId);
        $this->assertNotNull($pagamento->receipt_path);
        $this->assertSame(64, strlen($pagamento->receipt_hash));

        $this->anonimo()->getJson("/api/verificar-recibo/{$pagamento->verification_code}")
            ->assertOk()
            ->assertJsonPath('data.simulated', true);
    }

    // CT13 — RF07, RF12
    public function test_ct13_historico_e_painel_do_estudante(): void
    {
        $this->criarPedido('DEC_MAT');
        $this->criarPedido('HIST');

        $this->como(self::ESTUDANTE)->getJson('/api/student/requests')
            ->assertOk()->assertJsonCount(2, 'data');

        $this->como(self::ESTUDANTE)->getJson('/api/student/dashboard')
            ->assertOk()
            ->assertJsonPath('data.cards.requests', 2)
            ->assertJsonPath('data.cards.pending', 2)
            ->assertJsonPath('data.cards.payments', 2);

        // O outro estudante não vê estes pedidos.
        $this->como(self::ESTUDANTE_2)->getJson('/api/student/requests')
            ->assertOk()->assertJsonCount(0, 'data');
    }

    // CT14 — RF11
    public function test_ct14_notificacoes_internas_e_marcacao_como_lida(): void
    {
        $this->criarPedido();

        $resposta = $this->como(self::ESTUDANTE)->getJson('/api/notifications')->assertOk();
        $this->assertSame('Pedido registado', $resposta->json('data.0.title'));

        $this->como(self::ESTUDANTE)->getJson('/api/notifications/unread-count')->assertJsonPath('data.count', 1);
        $this->como(self::ESTUDANTE)->patchJson('/api/notifications/read-all')->assertOk();
        $this->como(self::ESTUDANTE)->getJson('/api/notifications/unread-count')->assertJsonPath('data.count', 0);

        $funcionario = User::where('email', 'funcionario@sigar.ao')->first();
        $this->assertTrue(SigarNotification::where('user_id', $funcionario->id)->where('title', 'Novo pedido de documento')->exists());
    }

    // CT15 — RF13
    public function test_ct15_painel_do_funcionario(): void
    {
        $resposta = $this->criarPedido();
        $this->como(self::ESTUDANTE)->postJson("/api/student/payments/{$resposta['payment']['id']}/confirm");

        $this->como(self::FUNCIONARIO)->getJson('/api/employee/dashboard')
            ->assertOk()
            ->assertJsonPath('data.processing_requests', 1)
            ->assertJsonPath('data.paid_payments', 1);

        $this->como(self::FUNCIONARIO)->getJson('/api/employee/requests')
            ->assertOk()
            ->assertJsonPath('data.0.payment.status', 'Pago');
    }

    // CT16 — RF13
    public function test_ct16_cancelamento_anula_a_referencia_pendente(): void
    {
        $resposta = $this->criarPedido();
        $pedido = DocumentRequest::find($resposta['request']['id']);

        $this->como(self::FUNCIONARIO)->putJson("/api/employee/requests/{$pedido->id}", [
            'document_type_id' => $pedido->document_type_id,
            'status' => 'Cancelado',
            'observations' => 'Pedido duplicado',
        ])->assertOk();

        $this->assertSame('Cancelado', $pedido->payment->fresh()->status);

        $this->como(self::ESTUDANTE)
            ->postJson("/api/student/payments/{$resposta['payment']['id']}/confirm")
            ->assertStatus(422);
    }

    // CT17 — RF14
    public function test_ct17_administrador_regista_estudante(): void
    {
        $curso = \App\Models\Course::first();

        $resposta = $this->como(self::ADMIN)->postJson('/api/students', [
            'name' => 'Marta Lopes',
            'email' => 'marta@sigar.ao',
            'bi' => '004455667LA022',
            'phone' => '923111222',
            'birth_date' => '2002-02-02',
            'gender' => 'Feminino',
            'course_id' => $curso->id,
            'status' => 'Activo',
        ])->assertCreated();

        $numero = $resposta->json('data.student_number');
        $this->anonimo()->postJson('/api/login', ['login' => $numero, 'password' => '004455667LA022'])->assertOk();
    }

    // CT18 — RF14, RNF10
    public function test_ct18_controlo_de_acesso_por_perfil(): void
    {
        $this->anonimo()->getJson('/api/student/dashboard')->assertUnauthorized();

        $this->como(self::ESTUDANTE)->getJson('/api/students')->assertForbidden();
        $this->como(self::ESTUDANTE)->getJson('/api/employee/requests')->assertForbidden();
        $this->como(self::FUNCIONARIO)->getJson('/api/payments')->assertForbidden();
        $this->como(self::ADMIN)->postJson('/api/document-requests', ['document_type_id' => 1])->assertForbidden();

        $this->como(self::ADMIN)->getJson('/api/reports/dashboard')->assertOk();
    }

    // CT19 — RF15
    public function test_ct19_relatorios_e_exportacao_pdf_e_excel(): void
    {
        $this->criarPedido();

        foreach (['students', 'employees', 'document-requests', 'payments'] as $relatorio) {
            $this->como(self::ADMIN)->get("/api/reports/{$relatorio}/pdf")
                ->assertOk()->assertHeader('content-type', 'application/pdf');

            $this->como(self::ADMIN)->get("/api/reports/{$relatorio}/excel")
                ->assertOk();
        }

        $this->como(self::FUNCIONARIO)->get('/api/reports/document-requests/pdf')->assertOk();
    }
}
