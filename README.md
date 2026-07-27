# KLAWS CRM

Plataforma de gestão operacional com CRM web, OCR de comprovantes, automação n8n, integração WhatsApp e comunicação com triagem por IA.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind v4, shadcn/ui |
| Autenticação | Supabase SSR |
| Banco | Supabase (PostgreSQL) |
| Orquestração | n8n |
| OCR Local | Tesseract via microserviço HTTP (Alpine + Node.js) |
| WhatsApp | WAHA (WWebJS) |
| IA | Gemini 3.6 Flash (triagem, agendamento, OCR, roteamento inteligente) |
| Conteinerização | Docker Compose |

## Arquitetura — Fluxo de Atendimento

```
Cliente → WhatsApp/Web
         ↓
     CRM Chat (IA):
       - Triagem: solicita CPF/Matrícula, identifica setor
       - Agendamento: consulta Google Calendar, cria/cancela eventos
       - OCR: detecta comprovantes, encaminha para OCR Service
       - Roteamento: texto → IA Agent; imagem/PDF/áudio/vídeo → placeholders/OCR
         ↓
     Funcionário assume atendimento (handoff)
         ↓
     IA deixa de responder (modo human locked)
```

A IA **não executa atendimento direto sem supervisão** no modo humano, mas no modo IA gerencia:
- Triagem inicial e encaminhamento para filas
- Agendamentos via Google Calendar (consultar/criar/cancelar)
- Detecção e encaminhamento de comprovantes para OCR
- Resposta a mensagens de texto via Gemini 3.6 Flash

- **WhatsApp Oficial:** atendimento por fila, conversas encerradas retornam para fila
- **WhatsApp Individual:** cada funcionário com número próprio; Líder gerencia disponibilidade
- **SLA:** contagem inicia após atribuição; 10 min sem resposta → alerta Líder

### Automações Existentes

```
Cliente → WhatsApp/Web → WAHA → n8n (Master Router)
                                      │
                       ┌──────────────┼──────────────┐
                       ▼              ▼              ▼
                CRM Chat      Agente Comprovante   OCR Service
                       │              │              │
                       ▼              ▼              ▼
                    Supabase ←── n8n ──→ OCR Service (Tesseract)
```

Cada agente é um workflow independente no n8n. O Master Router recebe todas as mensagens e roteia para o agente correto baseado no tipo de conteúdo.

## Estrutura de Pastas

```
├── .ai/                        # Documentação do projeto
│   ├── foundation/             # Engenharia, regras, constituição
│   │   ├── 00_PROJECT_CONSTITUTION.md
│   │   ├── 01_ENGINEERING_STANDARDS.md
│   │   ├── 02_DECISION_LOG.md
│   │   ├── 03_CODING_GUIDELINES.md
│   │   ├── 04_DATABASE_CONVENTIONS.md
│   │   ├── 05_API_CONVENTIONS.md
│   │   ├── 06_FRONTEND_CONVENTIONS.md
│   │   ├── 07_N8N_CONVENTIONS.md
│   │   ├── 08_SECURITY_GUIDELINES.md
│   │   ├── 09_TESTING_GUIDELINES.md
│   │   ├── 10_DOCUMENTATION_GUIDELINES.md
│   │   ├── AUTONOMOUS_MODE.md
│   │   ├── LOCAL_DEVELOPMENT.md
│   │   ├── PENDENCIAS_EXECUCAO_AUTONOMA.md
│   │   ├── QUALITY_GATE.md
│   │   └── SPRINT_EXECUTION.md
│   ├── architecture/           # Arquitetura do sistema
│   │   ├── ARCHITECTURE.md
│   │   ├── BACKEND_ARCHITECTURE.md
│   │   ├── COMMUNICATION_MODULE.md
│   │   ├── DATABASE.md
│   │   ├── FRONTEND_ARCHITECTURE.md
│   │   └── N8N_ARCHITECTURE.md
│   ├── roadmap/                # Estado, planejamento, changelog
│   │   ├── CHANGELOG.md
│   │   ├── PROJECT_STATE.md
│   │   ├── ROADMAP_AUTONOMO.md
│   │   ├── STATUS.md
│   │   └── TODO_NEXT.md
│   ├── adr/                    # Decisões arquiteturais
│   │   └── DECISION_LOG.md
│   ├── standards/              # Padrões técnicos
│   │   ├── API_STANDARDS.md
│   │   ├── DATABASE_STANDARDS.md
│   │   ├── N8N_STANDARDS.md
│   │   ├── SECURITY_STANDARDS.md
│   │   └── UI_STANDARDS.md
│   └── obsolete/               # Documentos legados
│       ├── AUDIT_REPORT.md
│       ├── DATABASE_INVENTORY.md
│       ├── FRONTEND_INVENTORY.md
│       ├── IMPLEMENTATION_QUEUE.md
│       ├── INFRA_PRE_MIGRATION.md
│       ├── INFRA_ROLLBACK_PLAN.md
│       ├── INTEGRATIONS_INVENTORY.md
│       ├── ORDEM_DE_EXECUCAO.md
│       ├── PROJECT_REVIEW.md
│       ├── RECOVERY_PLAN.md
│       ├── RISKS.md
│       ├── SPRINT_1_1.md
│       ├── SPRINT_1_2.md
│       ├── SPRINT_1_2_1.md
│       ├── SPRINT_1_3.md
│       ├── SPRINT_1_4.md
│       ├── SUMMARY.md
│       ├── TESTS.md
│       ├── WORKFLOW_INVENTORY.md
│       └── UX_*.md
├── crm/                        # Frontend Next.js
│   ├── src/app/                # Páginas e API Routes
│   └── src/components/         # Componentes React
├── infrastructure/             # Infraestrutura Docker (canônico)
│   ├── docker-compose.yml      # Orquestração unificada
│   ├── n8n/                    # Dados persistentes do n8n
│   ├── ocr-service/            # Microserviço Tesseract
│   ├── waha/                   # Sessões WhatsApp
│   └── scripts/                # Scripts e backups
├── docker-compose.yml          # ⚠️ Depreciado — usar infrastructure/
└── sprint*.js                  # ⚠️ Legado
```

## Como Instalar

1. Clone o repositório:
   ```bash
   git clone https://github.com/KevinLima25/klaws-crm.git
   cd klaws-crm
   ```

2. Configure as variáveis de ambiente:
   ```bash
   cp .env.example crm/.env.local
   # Edite crm/.env.local com suas chaves Supabase
   ```

3. Inicie os containers (infraestrutura unificada):
   ```bash
   cd infrastructure
   docker compose up -d
   ```

4. Acesse:
   - CRM Web: http://localhost:3001
   - n8n Editor: http://localhost:5678
   - OCR Service: http://localhost:3002/health

## Como Executar

### Containers (diretório canônico)

```powershell
cd C:\KLAWS\infrastructure

docker compose up -d                    # Iniciar todos
docker compose up -d ocr-service        # Apenas OCR
docker compose restart n8n              # Reiniciar n8n
docker compose logs n8n --tail 50       # Ver logs
docker compose build --no-cache crm     # Reconstruir CRM
docker compose up -d --force-recreate crm  # Atualizar CRM
```

### Desenvolvimento Local (CRM apenas, fora do Docker)

```powershell
cd C:\KLAWS\crm
npm run dev
# Acessar http://localhost:3000
```

> O container CRM (porta 3001) deve estar parado para usar a porta 3000.

### Deploy de Workflow

Os scripts `sprint*.js` realizam deploy e testes dos workflows no n8n via API.

> **Nota:** O diretório legado `C:\Users\User\Downloads\Waha N&N\` contém scripts duplicados.
> Use sempre os arquivos em `C:\KLAWS\` ou `C:\KLAWS\infrastructure\scripts\`.

## Workflows n8n

| Workflow | ID | Função |
|---|---|---|
| CRM Chat | WFCRM001chat01 | Chat web + WhatsApp, Master Router, detecção de comprovantes |
| Agente Comprovante | WFCRM001comp01 | Recebe arquivos, valida, salva, executa OCR, responde |
| WAHA Webhook | WgnQElkUjRP7f0J4 | Recebe mensagens WhatsApp e encaminha ao CRM Chat |
| Agente Comprovante (OCR) | WFCRM001ocr01 | ❌ Desativado (env vars) |
| Agente Agendamento | UH5kg99biTCqPZ1F | ❌ Inativo (Telegram) |

### Pipeline do Agente Comprovante

```
Webhook → VALIDAR ARQUIVO → Valido? → TEM BINARIO? → Write Binary File
                                                          ↓
                                                   EXECUTAR OCR (Tesseract)
                                                          ↓
                                                   SALVAR OCR .TXT
                                                          ↓
                                                   Set Metadados → RESPOSTA SUCESSO
```

## Roadmap

### Concluído
- ✅ UX 1.1 — Responsividade Mobile
- ✅ UX 1.2 — Dashboard Inteligente
- ✅ UX 2.0 — Timeline do Cliente
- ✅ UX 2.1 — Touch Targets e Refinamentos Mobile
- ✅ UX 2.2 — Central de Pendências
- ✅ UX 2.3 — Review Gate Fase 2
- ✅ UX 3.0 — Central de Atendimento
- ✅ INFRA 3.3 — Migração Controlada da Infraestrutura Docker

### Em Andamento
- 🔄 Sprint 3.2 — Consolidação da Documentação

### Planejado
- 📝 UX 3.1 — Perfil Operacional do Cliente
- 📝 UX 3.2 — Review Gate Fase 3
- 📝 INFRA 3.4 — Auditoria e Review Gate da Infraestrutura
- 📝 Sprint 4.0 — Communication Module

## Licença

Proprietária — Uso interno.
