# SIGAR - Plataforma Web de Autoatendimento Académico

**Plataforma Web de Autoatendimento Académico para Solicitação de Documentos e Pagamentos Digitais**

O SIGAR permite ao estudante do ensino superior pedir os seus documentos académicos pela internet. O estudante obtém uma referência de pagamento no formato Multicaixa, acompanha o pedido em cada fase e descarrega o documento em PDF. Cada documento tem um código de verificação e um QR Code, que qualquer pessoa pode usar para confirmar a sua autenticidade.

Projecto desenvolvido como Trabalho de Conclusão de Curso da Licenciatura em Engenharia Informática, na Faculdade de Engenharia e Novas Tecnologias da Universidade Gregório Semedo (Angola).

> **Prova de conceito: pagamentos simulados.** As referências seguem o formato Multicaixa (entidade, referência e montante), mas a confirmação do pagamento é simulada. O SIGAR ainda não está ligado à EMIS nem aos bancos.

---

## Funcionalidades

**Estudante**
- Solicitar documentos académicos, com o valor e o prazo de cada tipo de documento
- Referência de pagamento no formato Multicaixa, gerada automaticamente e válida durante 3 dias
- Consultar a referência pendente e confirmar o pagamento (simulado)
- Acompanhar o estado dos pedidos: Pendente → Em Processamento → Pronto → Entregue
- Descarregar os documentos e os recibos em PDF
- Notificações na plataforma e por email
- Alterar a palavra-passe e escolher o tema (claro ou escuro) da conta

**Funcionário**
- Tratar os pedidos já pagos, com filtros por estado
- Marcar os pedidos como Pronto (gera o PDF), Entregue ou Cancelado
- Consultar os pagamentos e os documentos prontos
- Exportar o relatório de pedidos

**Administrador**
- Gerir estudantes, funcionários e tipos de documento
- Consultar e gerir pedidos e pagamentos
- Relatórios em PDF e Excel
- Configurações da instituição e cópia de segurança da base de dados

**Validação pública (sem conta)**
- Validar um documento ou recibo pelo código, pela câmara ou por uma imagem do QR Code

## Regras de negócio principais

- Cada pedido tem um único pagamento associado, e os dois são gravados na mesma transacção.
- A referência expira ao fim de 3 dias sem pagamento.
- O pedido só passa a "Em Processamento" depois de o pagamento estar confirmado, e o funcionário só consegue tratar pedidos pagos.
- Ao passar a "Pronto", é gerado o PDF com o código de verificação, o QR Code e o hash SHA-256.

## Capturas do sistema

### Página inicial e acesso
| Página inicial | Login |
|---|---|
| ![Página inicial](docs/imagens/01-pagina-inicial.png) | ![Login](docs/imagens/02-login.png) |

### Estudante
| Painel | Solicitar documento |
|---|---|
| ![Painel do estudante](docs/imagens/03-estudante-painel.png) | ![Solicitar documento](docs/imagens/04-estudante-solicitar-documento.png) |

| Pagamentos | Referência no formato Multicaixa |
|---|---|
| ![Pagamentos](docs/imagens/05-estudante-pagamentos.png) | ![Referência de pagamento](docs/imagens/06-estudante-referencia-multicaixa.png) |

| Meus pedidos | Meus documentos |
|---|---|
| ![Meus pedidos](docs/imagens/07-estudante-meus-pedidos.png) | ![Meus documentos](docs/imagens/08-estudante-meus-documentos.png) |

### Funcionário
| Pedidos com filtros por estado | Processar pedido |
|---|---|
| ![Pedidos do funcionário](docs/imagens/09-funcionario-pedidos.png) | ![Processar pedido](docs/imagens/10-funcionario-processar-pedido.png) |

### Administrador
| Painel | Gestão de estudantes |
|---|---|
| ![Painel do administrador](docs/imagens/11-admin-painel.png) | ![Gestão de estudantes](docs/imagens/12-admin-estudantes.png) |

| Dados do estudante | Relatórios |
|---|---|
| ![Ver estudante](docs/imagens/13-admin-ver-estudante.png) | ![Relatórios](docs/imagens/14-admin-relatorios.png) |

### Documento emitido e validação pública
| Documento em PDF com QR Code | Validação pelo QR Code |
|---|---|
| ![Documento emitido](docs/imagens/16-documento-emitido.png) | ![Validação pública](docs/imagens/15-validacao-publica-qr.png) |

## Arquitectura

```
Navegador (React 19 + Vite)
        │  pedidos HTTP + token (Axios)
        ▼
API REST (Laravel 12, padrão MVC)
  autenticação (Sanctum) · autorização por perfil · validação · regras de negócio
        │  Eloquent ORM
        ▼
MySQL 8 (15 tabelas)
```

- **Back-end:** PHP 8.4, Laravel 12, Laravel Sanctum, DomPDF, Simple QrCode, Laravel Excel, PHPUnit
- **Front-end:** React 19, Vite 7, React Router, Axios, Recharts, jsQR
- **Base de dados:** MySQL 8

## Estrutura

```
SIGAR/
├── backend/    # API REST em Laravel
└── frontend/   # Aplicação React
```

---

## Instalação (Ubuntu)

### 1. Instalar as dependências do sistema

```bash
sudo apt update
sudo apt install -y software-properties-common curl unzip git

# PHP 8.4 e extensões
sudo add-apt-repository -y ppa:ondrej/php
sudo apt update
sudo apt install -y php8.4 php8.4-cli php8.4-mysql php8.4-mbstring php8.4-xml \
  php8.4-curl php8.4-zip php8.4-gd php8.4-bcmath php8.4-intl php8.4-sqlite3

# Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

# MySQL
sudo apt install -y mysql-server

# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2. Criar a base de dados

```bash
sudo mysql -e "CREATE DATABASE sigar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "CREATE USER 'sigar'@'localhost' IDENTIFIED BY 'uma_palavra_passe';"
sudo mysql -e "GRANT ALL PRIVILEGES ON sigar.* TO 'sigar'@'localhost'; FLUSH PRIVILEGES;"
```

### 3. Back-end

```bash
cd backend
cp .env.example .env
```

No `.env`, indique a base de dados:

```
DB_CONNECTION=mysql
DB_DATABASE=sigar
DB_USERNAME=sigar
DB_PASSWORD=uma_palavra_passe
```

Depois:

```bash
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve            # API em http://localhost:8000
```

### 4. Front-end

```bash
cd frontend
cp .env.example .env         # VITE_API_URL=http://localhost:8000/api
npm install
npm run dev                  # aplicação em http://localhost:5173
```

---

## Configuração (`backend/.env`)

| Variável | Para que serve |
|---|---|
| `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ENCRYPTION` | Envio de emails. Com `MAIL_MAILER=log`, os emails ficam em `storage/logs/laravel.log`. No Gmail, use uma *palavra-passe de aplicação*. |
| `SIGAR_URL_PUBLICA` | Endereço gravado nos QR Codes. Para os ler no telemóvel, use o IP do computador na rede (ex.: `http://192.168.1.10:8000`). |
| `SIGAR_ADMIN_EMAIL`, `SIGAR_ADMIN_PASSWORD` | Administrador por omissão. |
| `SIGAR_ADMIN2_EMAIL`, `SIGAR_ADMIN2_PASSWORD`, `SIGAR_ADMIN2_NAME` | Segundo administrador (opcional), criado com `php artisan db:seed --class=SecondAdminSeeder`. |

> Nunca envie o ficheiro `.env` para o repositório. Ele já está no `.gitignore`.

### Validar o QR Code com o telemóvel

1. Defina `SIGAR_URL_PUBLICA` com o IP do computador.
2. Arranque a API aberta à rede: `php artisan serve --host=0.0.0.0 --port=8000`.
3. Arranque o front-end com `npm run dev -- --host`.
4. Ligue o telemóvel à mesma rede Wi-Fi e gere um documento novo.

### Expiração das referências

As referências pendentes expiram ao fim de 3 dias. A verificação acontece sempre que as listas de pagamentos são consultadas, e também com:

```bash
php artisan sigar:expirar-pagamentos
```

Em produção, configure o agendador: `php artisan schedule:work`, ou uma tarefa cron que corra `php artisan schedule:run` a cada minuto.

---

## Utilizadores de demonstração (dados fictícios)

| Perfil | Identificador | Palavra-passe |
|---|---|---|
| Administrador | admin@sigar.ao | Admin@2026 |
| Funcionário | EMP202600001 | 001122334LA045 |
| Estudante | EST202600001 | 005566778LA041 |
| Estudante | EST202600002 | 009988776LA032 |

A palavra-passe inicial de estudantes e funcionários é o número do BI.

## Testes

```bash
cd backend
php artisan test
```

São executados 19 casos de teste (CT01 a CT19), com 183 verificações. Cobrem a autenticação, o controlo de acesso por perfil, a geração e a expiração das referências, o fluxo dos pedidos, a emissão de documentos e a validação pública. Correm numa base de dados SQLite em memória, sem tocar na base de dados MySQL.

## Limitações

- A confirmação do pagamento é simulada (sem integração com a EMIS ou com os bancos).
- Não foram feitos testes de carga, testes de intrusão nem testes com utilizadores reais.
- Os documentos têm código de verificação, QR Code e hash SHA-256, mas não têm assinatura digital qualificada.

## Trabalho futuro

- Integração com a EMIS ou com um prestador de pagamentos autorizado pelo BNA
- Notificações por SMS e WhatsApp
- Projecto-piloto numa instituição de ensino superior angolana
- Testes de segurança e de desempenho

---

## Autora

**Elizangila Katila Augusto dos Reis**
Licenciatura em Engenharia Informática, FENT, Universidade Gregório Semedo
Orientador: MSc. Helmer Capassola
