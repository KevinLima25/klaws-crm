# REGRAS TÉCNICAS — ESTRUTURA DE DIRETÓRIOS

**Documento ID:** DOC-0043
**Nome:** FOLDER_STRUCTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir a estrutura obrigatória de diretórios para o projeto KLAWS CRM.

---

## ESTRUTURA RAIZ

```
C:\KLAWS\
├── crm/                          # CRM Application (Next.js)
│   ├── src/                      # Código fonte
│   ├── supabase/                 # Migrations
│   ├── tests/                    # Testes
│   ├── scripts/                  # Scripts utilitários
│   ├── .env.local                # Variáveis de ambiente
│   ├── Dockerfile                # Container image
│   ├── next.config.ts            # Next.js config
│   ├── tsconfig.json             # TypeScript config
│   └── package.json              # Dependências
├── infrastructure/               # Infraestrutura Docker
│   ├── docker-compose.yml        # Orquestração
│   ├── .env                      # Variáveis de ambiente
│   ├── n8n/                      # Dados n8n
│   ├── ocr-service/              # OCR Service
│   └── waha/                     # WAHA sessions/media
├── RC/                           # Documentação RC Framework
│   └── RC-000/                   # Governance
├── RC-000/                       # (antigo) Documentos RC-000
├── RC-001/                       # UAT / Homologação
├── RC-002/                       # Integrações
├── RC-003/                       # Piloto
└── scripts/                      # Scripts de backup
```

---

## ESTRUTURA CRM (src/)

```
src/
├── app/                          # Next.js App Router
│   ├── admin/                    # Páginas administrativas
│   ├── api/                      # API Routes
│   │   ├── admin/                # Admin endpoints
│   │   ├── v1/                   # API versionada (72 endpoints)
│   │   │   ├── analytics/
│   │   │   ├── appointments/
│   │   │   ├── availability/
│   │   │   ├── communication/
│   │   │   ├── customers/
│   │   │   ├── departments/
│   │   │   ├── documents/
│   │   │   ├── employees/
│   │   │   ├── health/
│   │   │   ├── internal/
│   │   │   ├── readiness/
│   │   │   ├── receipts/
│   │   │   ├── reconciliation/
│   │   │   ├── roles/
│   │   │   └── version/
│   │   └── dev/                  # Dev endpoints
│   ├── auth/                     # Auth pages
│   ├── crm/                      # CRM pages (autenticadas)
│   ├── login/                    # Login page
│   ├── globals.css               # Estilos globais
│   ├── layout.tsx                # Layout root
│   └── page.tsx                  # Página inicial
├── components/                   # Componentes React
│   ├── ui/                       # shadcn/ui primitives
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   ├── scheduling/
│   └── *.tsx                     # Componentes compartilhados
├── lib/                          # Bibliotecas
│   ├── supabase/                 # Clients Supabase
│   │   ├── server.ts             # SSR (cookies)
│   │   ├── client.ts             # Browser
│   │   ├── admin.ts              # Service role
│   │   └── middleware.ts         # Middleware
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   ├── scheduling/
│   ├── conciliacao.ts
│   ├── import-parser.ts
│   ├── import-normalizer.ts
│   ├── roles.ts
│   └── utils.ts
├── modules/                      # Clean Architecture
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   └── scheduling/
└── proxy.ts                      # Middleware
```

---

## ESTRUTURA DE MÓDULO (CLEAN ARCHITECTURE)

```
module-name/
├── application/                  # Casos de uso e contratos
│   ├── auth.ts                   # Autorização do módulo
│   ├── contracts.ts              # Interfaces (ports)
│   └── use-cases.ts              # Casos de uso
├── domain/                       # Entidades e regras
│   └── rules.ts                  # Regras de negócio
├── infrastructure/               # Adaptadores
│   └── supabase-repository.ts    # Implementação concreta
├── api/                          # Utilitários HTTP
│   └── http.ts                   # Helpers de resposta
├── schemas/                      # Validação (Zod)
│   └── index.ts
└── types/                        # Tipos TypeScript
    └── index.ts
```

---

## INFRAESTRUTURA

```
infrastructure/
├── docker-compose.yml            # 4 serviços
├── .env                          # Variáveis de ambiente
├── n8n/
│   ├── data/                     # SQLite, config, workflows
│   ├── n8n-files/                # Arquivos gerenciados
│   └── files/                    # Diretório compartilhado
├── ocr-service/
│   ├── Dockerfile                # Alpine + Tesseract
│   ├── package.json              # Express
│   └── server.js                 # Servidor OCR
└── waha/
    ├── sessions/                 # Sessão Chrome
    └── media/                    # Mídias WhatsApp
```

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 6 — Estrutura de Módulos)
- Código fonte real — espelhar esta estrutura

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
