# SIGAR — Plataforma Web de Autoatendimento Académico

Prova de conceito desenvolvida no âmbito do Trabalho de Conclusão de Curso de Engenharia Informática (FENT — Universidade Gregório Semedo).

- `backend/` — API REST em Laravel 12 (PHP 8.4), MySQL, Laravel Sanctum.
- `frontend/` — aplicação React 19 com Vite.

> **Pagamentos simulados.** As referências seguem o formato Multicaixa (entidade + referência + montante), mas o pagamento é confirmado pelo próprio SIGAR, sem ligação à EMIS ou aos bancos.

## 1. Requisitos

- PHP 8.4 ou superior, com as extensões `pdo_mysql`, `pdo_sqlite` (para os testes), `mbstring`, `gd`, `zip`, `xml`
- Composer
- MySQL 8 (ou MariaDB)
- Node.js 20 ou superior

## 2. Back-end

```bash
cd backend
copy .env.example .env          # no Linux/macOS: cp .env.example .env
```

Edite o `.env` e indique a base de dados (crie antes uma base de dados vazia chamada `sigar`):

```
DB_DATABASE=sigar
DB_USERNAME=root
DB_PASSWORD=
```

Depois:

```bash
composer install                # a pasta vendor já vem incluída; este passo só é necessário se faltar
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve               # API em http://localhost:8000
```

**Base de dados já existente.** Se já tinha a base de dados `sigar` da versão anterior, basta `php artisan migrate`, que acrescenta a coluna `entity` à tabela `payments`. Para começar do zero com os utilizadores de demonstração, use `php artisan migrate:fresh --seed`; **este comando apaga todos os dados**.

### Email

Por omissão (`MAIL_MAILER=log`), os emails não são enviados: ficam registados em `storage/logs/laravel.log`. Para enviar emails reais (por exemplo, pelo Gmail), preencha `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` e `MAIL_ENCRYPTION` no `.env`. Use uma *palavra-passe de aplicação* do Gmail, nunca a palavra-passe da conta.

### Expiração automática das referências

As referências pendentes passam a "Expirado" ao fim de 3 dias. Isto acontece sempre que as listas de pagamentos são consultadas e também com o comando:

```bash
php artisan sigar:expirar-pagamentos
```

Em produção, configure o agendador do Laravel (`php artisan schedule:work`, ou uma tarefa cron com `php artisan schedule:run` a cada minuto).

## 3. Front-end

```bash
cd frontend
npm install
npm run dev                     # aplicação em http://localhost:5173
```

Se a API não estiver em `http://localhost:8000`, crie `frontend/.env` com `VITE_API_URL=http://endereco-da-api/api`.

## 4. Utilizadores de demonstração (dados fictícios)

| Perfil        | Identificador    | Palavra-passe    |
|---------------|------------------|------------------|
| Administrador | admin@sigar.ao   | Admin@2026       |
| Funcionário   | EMP202600001     | 001122334LA045   |
| Estudante     | EST202600001     | 005566778LA041   |
| Estudante     | EST202600002     | 009988776LA032   |

A palavra-passe inicial de estudantes e funcionários é o número do BI. O administrador pode ser alterado no `.env` (`SIGAR_ADMIN_EMAIL`, `SIGAR_ADMIN_PASSWORD`) antes de executar os seeders.

## 5. Percurso de demonstração

1. Entrar como **estudante** → *Documentos* → escolher "Declaração de Matrícula" → *Solicitar Documento*.
2. Em *Pagamentos* aparecem a entidade, a referência, o valor e a validade → *Já efectuei o pagamento*.
3. Entrar como **funcionário** → *Pedidos* → *Processar* → estado "Pronto" → *Guardar Alterações*. O PDF é emitido.
4. Voltar como **estudante** → *Meus Documentos* (ver/descarregar), *Notificações* e recibo em *Pagamentos*.
5. Validar o documento sem iniciar sessão: página inicial → *Validar documento* e introduzir o código impresso no PDF (ou ler o QR Code).

## 6. Testes automatizados

```bash
cd backend
php artisan test
```

São executados 19 casos de teste (CT01 a CT19) sobre uma base de dados SQLite em memória, sem tocar na base de dados MySQL. O ficheiro está em `backend/tests/Feature/SigarFluxoTest.php`.

## 7. O que foi alterado nesta versão

Consulte `ALTERACOES.md`.
