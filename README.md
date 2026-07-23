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
| IA | Gemini (apenas triagem) |
| Conteinerização | Docker Compose |

## Arquitetura — Fluxo de Atendimento

```
Cliente → WhatsApp/Web
         ↓
    IA faz triagem:
      solicita CPF ou Matrícula
      identifica setor
      encaminha para fila do setor
      informa posição na fila
         ↓
    Funcionário assume atendimento
         ↓
    IA deixa de responder
```

A IA **nunca** executa atendimento direto, nunca responde dúvidas e nunca realiza ações sem supervisão.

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
│   ├── ARCHITECTURE.md         # Arquitetura oficial
│   ├── CONTRACT.md             # Regras de desenvolvimento
│   ├── PROJECT_STATE.md        # Estado atual do projeto
│   ├── LOCAL_DEVELOPMENT.md    # Guia de desenvolvimento local
│   ├── reports/                # Inventários, auditorias, planos
│   ├── review/                 # Revisões e ADRs
│   └── sprints/                # Sprints UX, INFRA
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
