# Roume Backend — Java 17 + Spring Boot 3.4

API REST da plataforma **Roume** responsável pela triagem técnica de chamados de manutenção imobiliária, estimativa paramétrica de custos, enquadramento contratual (Lei do Inquilinato), aplicação das regras de pré-aprovação, ingestão via webhook (n8n) e persistência no **Cloud Firestore** via **Firebase Admin SDK**.

---

## Stack & Arquitetura

- **Java 17** + **Spring Boot 3.4.3** (`spring-boot-starter-web`, `spring-boot-starter-validation`)
- **Firebase Admin SDK 9.4.3** (verificação de tokens JWT do Firebase Auth + leitura/escrita no Cloud Firestore)
- **OpenAPI / Swagger UI** (`springdoc-openapi-starter-webmvc-ui`)
- **Fallback automático em memória** (`ROUME_STORAGE_MODE=auto`): se nenhuma chave de Service Account for informada, a API sobe imediatamente com repositório thread-safe em memória pré-populado; quando `GOOGLE_APPLICATION_CREDENTIALS` ou `FIREBASE_SERVICE_ACCOUNT_JSON` está configurada, valida o `Authorization: Bearer <Firebase ID Token>` e persiste diretamente em `workspaces/{uid}` no Cloud Firestore (`roume-3611b`).

---

## Como executar localmente

Na pasta `backend/`:

```powershell
.\mvnw.cmd spring-boot:run
```

A API iniciará em `http://localhost:8080`:

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **Healthcheck:** `http://localhost:8080/api/v1/health`

### Conectar ao Firebase (`roume-3611b`)

Defina a variável de ambiente apontando para o JSON da Service Account do projeto `roume-3611b`:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS="C:\caminho\para\serviceAccountKey.json"
$env:FIREBASE_PROJECT_ID="roume-3611b"
.\mvnw.cmd spring-boot:run
```

---

## Principais Endpoints (`/api/v1`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/v1/health` | Status da API, modo de armazenamento (`firestore` ou `in-memory`) e projeto Firebase |
| `POST` | `/api/v1/triagem/simular` | Simula classificação técnica, orçamento e regra sem gravar chamado |
| `GET` | `/api/v1/chamados` | Lista chamados com filtros (`status`, `responsabilidade`, `urgencia`, `busca`) |
| `GET` | `/api/v1/chamados/{id}` | Detalhes e linha do tempo de um chamado |
| `POST` | `/api/v1/chamados` | Abre chamado com triagem automática e trilha de auditoria |
| `PATCH` | `/api/v1/chamados/{id}/status` | Aprova manualmente, envia para revisão ou conclui chamado |
| `POST` | `/api/v1/chamados/{id}/notas` | Registra anotação operacional na linha do tempo |
| `DELETE` | `/api/v1/chamados/{id}` | Remove chamado |
| `GET` / `POST` / `DELETE` | `/api/v1/imoveis` | Carteira de imóveis com contagem e volume por unidade |
| `GET` / `PUT` | `/api/v1/regras` | Leitura e atualização do limite pré-aprovado, travas e SLAs |
| `POST` | `/api/v1/regras/reset-demo` | Restaura dados de demonstração do workspace |
| `GET` | `/api/v1/relatorios/resumo` | KPIs agregados, taxa de automação e divisão por categoria/encargo |
| `GET` | `/api/v1/auditoria` | Trilha de auditoria operacional |
| `POST` | `/api/v1/webhooks/n8n/chamados` | Endpoint de ingestão para automações externas (n8n / WhatsApp) |

---

## Testes & Build Docker

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
docker build -t roume-backend .
docker run -p 8080:8080 roume-backend
```
