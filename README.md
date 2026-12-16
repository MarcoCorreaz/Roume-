# ROUME — Manutenção Inteligente para Operações Imobiliárias

Plataforma web de triagem, estimativa paramétrica de custos e despacho automatizado de chamados de manutenção predial para imobiliárias, administradoras e gestoras de locação.

**Aplicação em produção (Firebase Hosting):** [https://roume-3611b.web.app](https://roume-3611b.web.app)

---

## Arquitetura & Stack

- **Frontend:** React 19 + TypeScript + Vite 6 + Tailwind CSS 4 + Motion (`motion/react`) + Recharts + Lucide React
- **Backend Java (API REST):** Java 17 + Spring Boot 3.4 + Firebase Admin SDK + OpenAPI/Swagger ([`backend/`](./backend/README.md))
- **Autenticação:** Firebase Authentication (E-mail/Senha e Sessão Anônima para Demonstração Instantânea)
- **Banco de Dados em Tempo Real:** Cloud Firestore (`workspaces/{workspaceId}` com isolamento multi-tenant via `firestore.rules`)
- **Hospedagem:** Firebase Hosting (`roume-3611b.web.app`)

---

## Principais Funcionalidades

- **Landing Page Institucional (`/`)**: Apresentação do fluxo operacional de 4 etapas e simulador interativo da regra de pré-aprovação.
- **Autenticação & Modo Demonstração (`/login`, `/cadastro`, `/recuperar-senha`)**: Acesso completo via Firebase Auth ou entrada em um clique em workspace isolado no Firestore.
- **Painel de Triagem (`/dashboard`)**: KPIs em tempo real, configuração dinâmica do limite de pré-aprovação (`R$`), distribuição de status e fila de chamados.
- **Gestão Completa de Chamados (`/chamados`)**: Filtros combinados por status, responsabilidade contratual e urgência, ordenação, exportação CSV e drawer de linha do tempo com aprovação manual, revisão, encerramento com custo final e notas operacionais.
- **Portal do Morador (`/abrir-chamado`)**: Abertura de chamados com cenários rápidos, upload e compressão automática de fotos, classificação segundo a Lei do Inquilinato (Lei 8.245/91) e prévia instantânea da decisão.
- **Carteira de Imóveis (`/imoveis`)**: Cadastro e acompanhamento de unidades com soma automática de chamados e orçamento estimado.
- **Regras de Negócio & Automação (`/regras`)**: Travas de segurança (estrutural/crítica e condomínio), SLAs por urgência, simulador ao vivo, contrato JSON para integração com n8n/webhooks e restauração da base de demonstração.
- **Relatórios & Auditoria (`/relatorios`)**: Gráficos de orçamento por categoria, divisão de encargos e trilha de auditoria imutável gravada no Firestore.

---

## Execução Local

```bash
npm install
cp .env.example .env
npm run dev
```

### Validação e Deploy

```bash
npm run lint
npm run build
npx -y firebase-tools@latest deploy --project roume-3611b
```
