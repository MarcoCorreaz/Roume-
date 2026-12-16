<div align="center">
  <img src="./public/favicon.svg" alt="Roume Logo" width="72" />
  <h1>ROUME</h1>
  <p><em>Manutenção inteligente para operações imobiliárias — da solicitação do morador à decisão financeira auditável.</em></p>

  <p>
    <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-0284C7?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS_4-0EA5E9?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 17" />
    <img src="https://img.shields.io/badge/Spring_Boot_3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 3.4" />
    <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=1E293B" alt="Firebase" />
    <img src="https://img.shields.io/badge/OpenAPI_3-85EA2D?style=for-the-badge&logo=openapiinitiative&logoColor=1E293B" alt="OpenAPI 3" />
  </p>

  <p>
    <a href="https://roume-3611b.web.app" target="_blank"><strong>→ Acessar Aplicação ao Vivo</strong></a>
    &nbsp;•&nbsp;
    <a href="#-a-ideia-e-o-problema-que-resolvemos">A Ideia</a>
    &nbsp;•&nbsp;
    <a href="#%EF%B8%8F-como-a-roume-funciona">Como Funciona</a>
    &nbsp;•&nbsp;
    <a href="#-teste-rápido-em-1-minuto">Teste Rápido</a>
    &nbsp;•&nbsp;
    <a href="#%EF%B8%8F-arquitetura-técnica--segurança">Arquitetura</a>
    &nbsp;•&nbsp;
    <a href="#-back-end-em-java-spring-boot-34">Back-end Java</a>
    &nbsp;•&nbsp;
    <a href="#-como-executar-localmente">Rodar Localmente</a>
  </p>
</div>

---

## 💡 A Ideia e o Problema que Resolvemos

A gestão de manutenção predial em imobiliárias e administradoras costuma depender de mensagens espalhadas em aplicativos de conversa, planilhas manuais e aprovações informais. Na prática, isso gera cinco gargalos recorrentes:

- **Demora na triagem de urgência:** solicitações críticas (como curto-circuito ou vazamento de gás) se misturam a pedidos simples do dia a dia.
- **Dúvida de responsabilidade contratual:** dificuldade constante para distinguir encargos do **inquilino**, do **proprietário** ou do **condomínio**.
- **Falta de padrão orçamentário:** orçamentos sem referência técnica prévia atrasam o despacho do prestador.
- **Aprovações descentralizadas:** até reparos de baixo valor ficam travados esperando validação humana.
- **Pouca visibilidade gerencial:** ausência de métricas sobre volume de chamados, custo por categoria, taxa de automação e trilha de auditoria.

A **Roume** transforma esse processo em um **fluxo único, rastreável e orientado por regras**: recebe o relato do morador (com foto), interpreta o problema, estima o custo paramétrico, classifica a responsabilidade pela **Lei do Inquilinato (Lei 8.245/91)** e aplica automaticamente o teto financeiro configurado pela operação — concentrando a atenção da equipe apenas nos casos que realmente precisam de análise humana.

---

## 🎯 Quem Atendemos

| Perfil | Como a Roume ajuda |
|---|---|
| **Imobiliárias e Administradoras** | Centralizam chamados de múltiplas carteiras em uma única fila decisória e padronizam a régua financeira da equipe. |
| **Gestoras de Locação** | Separam encargos entre inquilino, proprietário e condomínio com parecer técnico fundamentado e registro do custo final. |
| **Proprietários e Gestores de Patrimônio** | Ganham previsibilidade: micro-reparos dentro do teto combinado seguem rápido; intervenções estruturais ou caras exigem aprovação. |
| **Equipes de Facilities e Manutenção** | Recebem solicitações com categoria, urgência, prestador sugerido, evidência fotográfica e histórico em linha do tempo. |
| **Moradores e Inquilinos** | Registram problemas em menos de um minuto pelo Portal do Morador, com envio de foto e protocolo rastreável (`CHM-YYYY-NNN`). |

---

## ⚙️ Como a Roume Funciona

O fluxo operacional é estruturado em **4 etapas principais**:

1. **Recebimento:** o morador envia o relato, categoria e foto pelo **Portal do Morador** (`/abrir-chamado`), ou a solicitação entra via automação externa (como **n8n** / WhatsApp) no webhook da API.
2. **Triagem Inteligente:** o motor de triagem analisa o texto, identifica o tipo de ocorrência (hidráulica, elétrica, estrutural, fechadura, climatização, gás, melhoria etc.), estima o custo em reais, sugere o prestador técnico e aponta a responsabilidade legal.
3. **Decisão por Regra Financeira e Governança:** o orçamento estimado é comparado ao **Limite Pré-Aprovado Vigente** (padrão **R$ 250,00**) e às travas de segurança (casos estruturais, críticos ou condominiais).
4. **Acompanhamento e Auditoria:** no painel operacional, a agência acompanha cada chamado em uma linha do tempo lateral, aprova manualmente, solicita revisão ou conclui com o custo final — gravando tudo na **Trilha de Auditoria**.

### Fluxograma Operacional

```mermaid
flowchart TD
    A[Morador envia solicitação ou automação n8n recebe] --> B[Descrição, categoria, urgência e foto]
    B --> C[Motor de Triagem Roume]
    C --> D[Estima custo, prestador e responsabilidade]
    D --> E{Trava estrutural/crítica ou condomínio?}
    E -->|Sim| G[AGUARDANDO_APROVACAO]
    E -->|Não| F{Orçamento <= Limite vigente?}
    F -->|Sim| H[APROVADO_SISTEMA]
    F -->|Não| G
    H --> I[Despacho automático liberado]
    G --> J[Operador revisa na linha do tempo]
    J --> K{Decisão da agência}
    K -->|Aprovar| L[APROVADO_AGENCIA]
    K -->|Investigar / Orçar| M[REVISAO_MANUAL]
    M --> J
    L --> I
    I --> N[Execução e registro de custo final]
    N --> O[CONCLUIDO + Auditoria em tempo real]
```

### Status dos Chamados & Regra de Decisão

| Status | Significado na Operação |
|---|---|
| `APROVADO_SISTEMA` | Orçamento dentro do limite vigente e sem travas ativas; liberado automaticamente para despacho. |
| `AGUARDANDO_APROVACAO` | Excedeu o limite configurado ou acionou trava de segurança (estrutural, crítica ou condomínio). |
| `APROVADO_AGENCIA` | Um operador revisou o caso no painel e autorizou manualmente o atendimento. |
| `REVISAO_MANUAL` | Caso encaminhado para vistoria adicional, novo orçamento ou anuência do proprietário. |
| `CONCLUIDO` | Serviço finalizado e encerrado pela equipe, com registro opcional do custo final apurado. |

```text
se (bloquear_condominio && responsabilidade == CONDOMINIO):
    AGUARDANDO_APROVACAO
senão se (bloquear_estrutural && (categoria == Estrutural || urgencia == CRITICA)):
    AGUARDANDO_APROVACAO
senão se (orcamento_ia <= limite_aprovacao):
    APROVADO_SISTEMA
senão:
    AGUARDANDO_APROVACAO
```

---

## 🚀 Teste Rápido em 1 Minuto

A aplicação está hospedada em produção no Firebase Hosting: **[https://roume-3611b.web.app](https://roume-3611b.web.app)**

1. Acesse **https://roume-3611b.web.app** e explore o **Simulador da Regra** interativo na página inicial.
2. Clique em **Acessar Painel** (`/login`) e clique em **"Entrar em Modo Demonstração"** — uma sessão autenticada no Firebase é criada na hora com um workspace isolado no Cloud Firestore já populado com 5 imóveis, 6 chamados realistas e histórico de auditoria.
3. No **Painel de Triagem** (`/dashboard`), altere o **Limite Pré-Aprovado** (ex.: de `250` para `350`), clique em **Atualizar Limite** e recarregue a página para comprovar a persistência em tempo real no Firestore.
4. Clique em qualquer chamado com status `Aguardando aprovação` (ex.: `IMV-089`) para abrir o drawer com foto, parecer, barra de comparação orçamentária e clique em **Aprovar Manualmente**.
5. Acesse **Abrir Chamado** (`/abrir-chamado`), escolha um cenário rápido (ex.: *Torneira vazando* ou *Infiltração no teto*), anexe uma foto e envie — veja a triagem automática na hora e acompanhe o novo chamado no `/dashboard`.
6. Visite **Relatórios** (`/relatorios`) para visualizar os gráficos por categoria/responsabilidade e a **Trilha de Auditoria em Tempo Real** com todas as ações feitas durante o teste.

---

## 🖥️ Telas e Funcionalidades da Aplicação

| Rota | Módulo | Descrição |
|---|---|---|
| `/` | **Landing Page** | Apresentação institucional em branco e azul-claro, simulador interativo da regra, fluxo em 4 etapas e FAQ. |
| `/login` | **Autenticação** | Login via Firebase Authentication (E-mail/Senha) e botão **Modo Demonstração** (Firebase Anonymous Auth). |
| `/cadastro` | **Criação de Workspace** | Cadastro de novo gestor e imobiliária com provisionamento automático no Firestore. |
| `/recuperar-senha` | **Recuperação de Senha** | Envio de link de redefinição via Firebase Authentication. |
| `/abrir-chamado` | **Portal do Morador** | Formulário guiado com cenários rápidos, compressão automática de foto via Canvas e prévia da triagem. |
| `/dashboard` | **Painel de Triagem** | 4 KPIs em tempo real, edição rápida do limite financeiro, distribuição de status e tabela filtrável. |
| `/chamados` | **Fila Completa** | Busca textual, filtros por status/responsabilidade/urgência, ordenação, exportação **CSV** e drawer de detalhes. |
| `/imoveis` | **Carteira de Imóveis** | Cadastro/remoção de unidades com contagem de chamados e volume estimado consolidados por imóvel. |
| `/regras` | **Regras & Automação** | Travas estruturais/condominiais, SLAs por urgência, simulador ao vivo, contrato JSON para n8n e reset da demo. |
| `/relatorios` | **Relatórios & Auditoria** | Gráficos (Recharts) de orçamento por categoria e divisão de encargos + tabela de auditoria em tempo real. |

---

## 🏗️ Arquitetura Técnica & Segurança

```mermaid
flowchart LR
    U[Morador / Portal Web] --> FE[Front-end React 19 + Vite<br/>Firebase Hosting]
    N8N[Canal Externo / n8n Webhook] --> API[Back-end Java 17 + Spring Boot 3.4<br/>REST API + OpenAPI]
    FE -->|Auth + onSnapshot em tempo real| FB[(Firebase Auth &<br/>Cloud Firestore)]
    FE -.->|Ponte opcional JWT Bearer| API
    API -->|Firebase Admin SDK| FB
```

### Persistência e Isolamento no Cloud Firestore

Cada conta autenticada (seja por e-mail/senha ou sessão de demonstração) opera isolada sob `workspaces/{workspaceId}` (`workspaceId == request.auth.uid`):

- `workspaces/{uid}` — metadados da imobiliária e controle de seed idempotente.
- `workspaces/{uid}/config/system` — limite vigente (`limite_aprovacao`), travas de governança e SLAs.
- `workspaces/{uid}/imoveis/{imovelId}` — unidades cadastradas (`IMV-004`, `IMV-089`, etc.).
- `workspaces/{uid}/chamados/{chamadoId}` — chamados, parecer, orçamento, foto, status e lista de anotações.
- `workspaces/{uid}/auditoria/{logId}` — eventos operacionais **append-only** (somente leitura e criação permitidas via [`firestore.rules`](./firestore.rules); atualização e exclusão bloqueadas).

### Estrutura do Repositório

```text
Roume-Dashbord/
├── backend/                          # API REST Java 17 + Spring Boot 3.4
│   ├── src/main/java/com/roume/backend/
│   │   ├── config/                   # Firebase Admin SDK, CORS e OpenAPI/Swagger
│   │   ├── controller/               # Endpoints /api/v1 (Chamados, Imóveis, Regras, Triagem, Webhook)
│   │   ├── domain/                   # Entidades e enums do domínio
│   │   ├── dto/                      # Contratos de entrada/saída com Jakarta Validation
│   │   ├── exception/                # Tratamento global de erros REST (@RestControllerAdvice)
│   │   ├── repository/               # Persistência dual: Cloud Firestore e fallback em memória
│   │   ├── security/                 # Validação de Bearer JWT do Firebase Auth
│   │   └── service/                  # TriageEngineService, TicketService, PropertyService, RulesService
│   ├── src/test/java/                # Testes unitários e de integração (MockMvc)
│   ├── Dockerfile                    # Container pronto para Cloud Run / Render
│   └── pom.xml                       # Dependências Maven (Spring Boot, Firebase Admin, Springdoc)
├── public/
│   └── favicon.svg                   # Emblema geométrico Roume
├── src/
│   ├── components/
│   │   ├── brand/                    # RoumeLogo
│   │   ├── effects/                  # SpotlightCard, TextRotate, ShineButton, NumberFlow, PageTransition
│   │   ├── layout/                   # AppShell, ProtectedRoute
│   │   ├── tickets/                  # TicketDetailDrawer, TicketComposer, NewTicketModal
│   │   └── ui/                       # Button, StatusBadge, UrgencyBadge, ResponsibilityBadge, EmptyState
│   ├── contexts/                     # AuthContext (Firebase Auth) e WorkspaceContext (Firestore sync)
│   ├── lib/                          # firebase.ts, firestoreService.ts, triageEngine.ts, seedData.ts, apiClient.ts
│   ├── pages/                        # As 10 rotas da aplicação
│   └── types/                        # Tipagens TypeScript compartilhadas
├── firebase.json                     # Configuração de Hosting, Firestore e Auth
├── firestore.rules                   # Regras de segurança multi-tenant e validação de schema
└── package.json                      # Scripts e dependências do front-end React
```

---

## ☕ Back-end em Java (Spring Boot 3.4)

O módulo [`backend/`](./backend/README.md) implementa toda a regra de negócio da Roume como uma API REST em **Java 17 + Spring Boot 3.4.3**, pronta para atuar como serviço central ou receptor de automações externas.

### Principais Endpoints (`/api/v1`)

| Método | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/api/v1/health` | Status da API, projeto Firebase e modo de persistência ativo (`firestore` ou `in-memory`) |
| `POST` | `/api/v1/triagem/simular` | Simula parecer, responsabilidade e status sem gravar na base |
| `GET` / `POST` | `/api/v1/chamados` | Lista chamados com filtros ou cria novo chamado com triagem automática |
| `PATCH` | `/api/v1/chamados/{id}/status` | Aprova manualmente, envia para revisão ou conclui com custo final |
| `POST` | `/api/v1/chamados/{id}/notas` | Adiciona anotação operacional à linha do tempo |
| `GET` / `POST` / `DELETE` | `/api/v1/imoveis` | Gerencia a carteira de imóveis com totalizadores de chamados e orçamento |
| `GET` / `PUT` | `/api/v1/regras` | Consulta e atualiza o limite pré-aprovado, travas e SLAs |
| `POST` | `/api/v1/regras/reset-demo` | Restaura os dados iniciais de demonstração |
| `GET` | `/api/v1/relatorios/resumo` | Retorna KPIs consolidados, taxa de automação e quebras por categoria/encargo |
| `GET` | `/api/v1/auditoria` | Consulta a trilha de auditoria do workspace |
| `POST` | `/api/v1/webhooks/n8n/chamados` | Ingestão automatizada de chamados vindos do n8n (protegido opcionalmente por `X-Roume-Webhook-Secret`) |

### Contrato de Ingestão (`POST /api/v1/webhooks/n8n/chamados`)

```json
{
  "imovel_id": "IMV-004",
  "morador_nome": "Mariana Duarte",
  "categoria": "Hidráulica",
  "descricao_problema": "Torneira do banheiro vazando pela base.",
  "parecer_ia": "Desgaste de vedação cerâmica. Estimativa R$ 180,00.",
  "orcamento_ia": 180,
  "responsabilidade": "PROPRIETARIO",
  "url_foto": "https://cdn.exemplo.com/evidencia.jpg"
}
```

> **Modo dual (`ROUME_STORAGE_MODE=auto`):** sem Service Account configurada, o back-end inicia automaticamente com repositório thread-safe em memória pré-populado para desenvolvimento e testes imediatos. Ao definir `GOOGLE_APPLICATION_CREDENTIALS` (ou `FIREBASE_SERVICE_ACCOUNT_JSON`), passa a validar `Authorization: Bearer <Firebase ID Token>` e persistir diretamente no Cloud Firestore (`roume-3611b`).

---

## 🛠️ Como Executar Localmente

### Pré-requisitos

- **Node.js 20+** e **npm** (para o front-end)
- **Java 17+** (para o back-end — o Maven Wrapper `mvnw` já está incluído no projeto)

### 1. Front-end (React + Vite)

```bash
npm install
cp .env.example .env
npm run dev
```

Acesse `http://localhost:5173`. Para validar tipagem e gerar build de produção:

```bash
npm run lint
npm run build
```

### 2. Back-end Java (Spring Boot)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

- API disponível em `http://localhost:8080`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Testes automatizados (JUnit 5 + MockMvc):**

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

### 3. Deploy no Firebase

```bash
npx -y firebase-tools@latest deploy --project roume-3611b
```

---

## 📈 Evolução Futura

- Portal dedicado de prestadores para aceite de ordem de serviço, agenda e upload de nota fiscal.
- Notificações automáticas (WhatsApp / e-mail) ao morador e ao proprietário em cada mudança de status.
- Análise multimodal direta de fotos via Gemini / Firebase AI Logic para extrair severidade e itens danificados.
- Controle multiusuário por papéis dentro da mesma agência (Operador, Financeiro, Síndico, Proprietário).

---

## 👥 Integrantes do Grupo

- Aleff Teixeira de Souza
- Marco Antonio Lopes Correa
- Felipe Gabriel Oliveira Barbosa
- Allan Vinícios Marques Ferreira

---

<div align="center">
  <p>Projeto Integrador • ROUME</p>
  <p><a href="https://roume-3611b.web.app">roume-3611b.web.app</a></p>
</div>
