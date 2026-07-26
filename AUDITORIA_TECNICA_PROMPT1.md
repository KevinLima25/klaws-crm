# AUDITORIA TÉCNICA — PROMPT 1

**Data:** 2026-07-24
**Status:** Auditoria concluída, aguardando PROMPT 2

---

## MAPA DE DEPENDÊNCIAS

```
Browser ──▶ Next.js 16 (SSR) ──▶ Supabase (Auth + DB + Storage)
                                    │
                                    ├── n8n (workflows, 5 templates, INACTIVE)
                                    ├── OCR Service (Tesseract, Docker)
                                    ├── WAHA (WhatsApp, QR pendente)
                                    └── APIs REST (66 routes)
```

## PROBLEMAS ENCONTRADOS

### CRÍTICOS (bloqueiam funcionamento)

| ID | Severidade | Arquivo | Problema | Impacto | Correção |
|----|-----------|---------|----------|---------|----------|
| P1-01 | 🔴 ALTA | `download/route.ts:35` | `Buffer<ArrayBufferLike>` não atribuível a `BodyInit`. Supabase Storage `download()` retorna `Blob`, convertido para `Buffer` que não é compatível com `Response()` | Download de documentos quebra com HTTP 500 | Converter Buffer para Uint8Array ou Blob antes de retornar |
| P1-02 | 🔴 ALTA | `n8n/workflows/communication/*.json` | 5 workflows em `active: false` | Nenhum fluxo de comunicação executa | Ativar workflows via n8n API ou UI |
| P1-03 | 🔴 ALTA | `n8n/workflows/.../KLAWS_COMM_001_Inbound_WhatsApp.json` | Referencia `{{ $env.CRM_BASE_URL }}` que não existe em nenhum .env | Workflow falha ao tentar chamar CRM API | Adicionar `CRM_BASE_URL=http://crm:3000` ao n8n no docker-compose |
| P1-04 | 🔴 ALTA | `migrations/00017_seed_role_permissions.sql` | Hardcoded UUIDs gerados por `gen_random_uuid()` em 00012 | Falha em fresh deploy - UUIDs não correspondem | Reescrever 00017 usando subqueries ou lookup por nome |
| P1-05 | 🔴 ALTA | `migrations/00002_add_cargo_to_profiles.sql` + `00003_*.sql` | Referenciam `public.funcionarios` mas tabela nunca é criada nas migrations | Migrations quebram se tabela não existir | Criar migration para `funcionarios` ou documentar criação manual |

### MÉDIOS (impactam funcionalidade)

| ID | Severidade | Arquivo | Problema | Impacto |
|----|-----------|---------|----------|---------|
| P1-06 | 🟡 MÉDIA | `src/proxy.ts` | CSP `connect-src 'self' https:` bloqueia chamadas do browser para `http://localhost:5678` | Chat não consegue chamar webhook n8n do frontend |
| P1-07 | 🟡 MÉDIA | `migrations/00015_reconciliation_core.sql` + `00016_analytics_core.sql` | RLS com `USING (true)` (qualquer usuário autenticado) | Dados de conciliação e analytics expostos |
| P1-08 | 🟡 MÉDIA | `n8n/workflows/...` | Workflows definem path `communication/inbound` mas n8n expõe em `/webhook/` prefix | Inconsistência de roteamento |
| P1-09 | 🟡 MÉDIA | `docker-compose.yml` | n8n não tem `CRM_BASE_URL` configurado | Workflow não sabe como chamar CRM |

### BAIXOS (não bloqueiam mas merecem atenção)

| ID | Severidade | Arquivo | Problema |
|----|-----------|---------|----------|
| P1-10 | 🟢 BAIXA | `src/lib/conciliacao.ts` | 947 linhas - arquivo monolítico, mistura regras + persistência + API |
| P1-11 | 🟢 BAIXA | `src/app/api/v1/version/route.ts` | Version hardcoded como `1.0.0-rc.1` - não reflete release |
| P1-12 | 🟢 BAIXA | `infrastructure/.env` | WAHA_API_KEY, N8N_ENCRYPTION_KEY em texto plano |
| P1-13 | 🟢 BAIXA | `eslint.config.mjs` | Lint script aponta para diretório `lint` inexistente |
| P1-14 | 🟢 BAIXA | WAHA | Sessão webjs existe mas QR code não escaneado - WhatsApp não conecta |

## PONTOS VERIFICADOS E APROVADOS

| Item | Status | Evidência |
|------|--------|-----------|
| TypeScript | ⚠️ 1 erro (P1-01) | `tsc --noEmit` |
| Tests (Vitest) | ✅ 58/58 pass | `vitest run` |
| Containers | ✅ 4/4 healthy | `docker compose ps` |
| APIs (health, version, login) | ✅ 3/3 HTTP 200 | Teste real |
| n8n health | ✅ HTTP 200 | Teste real |
| OCR health | ✅ HTTP 200 | Teste real |
| Webhooks | ✅ 4/4 respondendo | Teste real |
| Cross-container (CRM→n8n, CRM→OCR) | ✅ HTTP 200 | Teste real |
| Migrations count | ✅ 18/18 | Listagem |
| Clean Architecture | ✅ 7 módulos domain/application/infrastructure | Análise |
| RPCs | ✅ 10 definidas | Migrations |
| Build (Docker) | ✅ Container crm healthy | Docker |
| Debug endpoints removidos | ✅ Sem stubs | Análise |

## RESUMO

- **Problemas críticos:** 5 (bloqueiam funcionalidades)
- **Problemas médios:** 4 (impactam usabilidade)
- **Problemas baixos:** 4 (cosméticos/config)
- **Total de problemas:** 13
- **Pontos aprovados:** 14

## NOTA TÉCNICA PROVISÓRIA: 60/100 (pendente correções)
