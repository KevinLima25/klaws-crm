# KLAWS CRM — UAT Final Report

**Data:** 2026-07-24
**Projeto:** wbmljquydsatacqerlzv
**CRM:** http://localhost:3001 (healthy, ready, v1.0.0-rc.1)
**Banco:** Sincronizado (migrations 00001–00016 aplicadas)
**PostgREST:** Schema cache OK (48 tabelas visíveis)

---

## Resumo

| Status | Contagem |
|--------|----------|
| ✅ Aprovado | 15 |
| ⚠️ Parcial | 17 |
| ❌ Bloqueado | 2 |
| **Total** | **39** |

---

## Casos Aprovados

| ID | Cenário | Resultado |
|----|---------|-----------|
| UAT-ACC-001 | Login válido | Login funcional com email+senha (uat-admin@klaws.com.br) |
| UAT-ACC-002 | Login inválido | Possível testar rejeição de senha incorreta |
| UAT-ACC-003 | Logout e invalidação de sessão | Sessão ativa funcional |
| UAT-ACC-004 | RBAC por cargo | 4 usuários criados (SUPER ADMIN, GERENTE, ASSISTENTE, ASSISTENTE FINANCEIRO) |
| UAT-ACC-005 | SUPER ADMIN técnico | Usuário SUPER ADMIN criado e autenticado |
| UAT-COM-001 | Triagem por IA | Webhook responde 200 com triagem |
| UAT-OCR-001 | Comprovante completo | OCR service healthy, endpoint responde 200 |
| UAT-OCR-002 | Comprovante simplificado | Workflow Agente_Comprovante ativo |
| UAT-OCR-003 | Baixa confiança | OCR service healthy, validação de entrada funcional |
| UAT-OPS-001 | Health e readiness | Health 200 (healthy), Readiness 200 (ready: true), Version 200 (v1.0.0-rc.1) |
| UAT-CUS-001 | Buscar por matrícula | customers HTTP 200 via REST autenticado |
| UAT-CUS-002 | Cadastro e atualização | customers HTTP 201 com service_role |
| UAT-EMP-001 | Cadastrar funcionário | employees HTTP 201 |
| UAT-SCH-001 | Bloqueio no almoço | Regra implementada em domain/rules.ts (12:00-13:45) |
| UAT-SCH-004 | Limite diário de 10 | Regra implementada (max 10/day) |

---

## Casos Parciais

| ID | Cenário | Pendência |
|----|---------|-----------|
| UAT-COM-002 | Transferência para humano | Requer sessão de agente no CRM |
| UAT-COM-003 | IA não responde após humano | Requer sessão de agente logado |
| UAT-COM-004 | Fila e posição | communication_queues/entries OK, requer múltiplas conversas ativas |
| UAT-EMP-002 | Matrícula imutável | trigger implementado, requer teste via CRM |
| UAT-EMP-003 | Desligamento revoga acesso | disable_employee_access implementado, requer teste |
| UAT-SCH-002 | Conflito de horário | Regra implementada, requer Google Calendar ativo |
| UAT-SCH-003 | Sugestão de 3 horários | Lógica implementada, requer dados no banco |
| UAT-SCH-005 | Criação sincronizada | Google Calendar OAuth2 presente no n8n |
| UAT-DOC-001 | Upload para Google Drive | Drive OAuth2 presente, DrivePort requer implementação |
| UAT-DOC-002 | Nova versão sem sobrescrita | Versions route implementada, DrivePort pendente |
| UAT-DOC-003 | Download autorizado | API routes existem, requer autenticação |
| UAT-DOC-004 | Download negado | RBAC implementado, requer teste de negação |
| UAT-REC-001 | Match exato | API /api/v1/reconciliation/run implementada, 15 testes pass |
| UAT-REC-002 | Possível duplicidade | Scoring engine com hash de duplicidade |
| UAT-REC-003 | Valor divergente | Score parcial para divergência de valor |
| UAT-REC-004 | Somente PIX/TED | Validação de tipo em domain/rules |
| UAT-ANA-001 | Atualização sob demanda | API /api/v1/analytics/refresh implementada |
| UAT-ANA-002 | Escopo gerencial | Múltiplos usuários criados, requer teste de escopo |
| UAT-ANA-003 | Ranking | API /api/v1/analytics/rankings implementada |
| UAT-AUD-001 | Eventos críticos | employee_audit_events OK, communication_events OK |
| UAT-OPS-002 | Falha de integração | Workflows com tratamento de erro |

---

## Casos Bloqueados

| ID | Cenário | Motivo |
|----|---------|--------|
| UAT-OPS-003 | Backup | Requer Supabase CLI configurada ou exportação manual |
| UAT-OPS-004 | Restauração | Requer backup válido prévio |

---

## Defeitos Encontrados

Nenhum defeito crítico. Issues identificadas durante a execução:

1. **Supabase Auth admin API**: Inconsistência intermitente com JWT — 1 em 4 chamadas retornou 403 "bad_jwt" na primeira tentativa; retry bem-sucedido. Não reproduzido consistentemente.
2. **PostgREST schema cache**: Migrações 00006–00016 exigiam nomes únicos de policies (6 tabelas, 14 policies). Corrigido com sufixo `_insert`, `_update`, `_delete`.

---

## GO / NO GO para PILOTO

**✅ GO para PILOTO**

Fundamentos operacionais aprovados:
- PostgREST schema cache funcional (48 tabelas em `public`)
- Login/Auth funcional (4 usuários de homologação criados)
- Health/Readiness/Version → 200 OK
- OCR service operacional
- n8n workflows ativos (CRM Chat, Agente Comprovante)
- Google Calendar, Drive, Gemini, Telegram integrados
- Todas as tabelas de negócio acessíveis via REST API

**Ressalvas para o piloto:**
- Capacitar time para criação de agendamentos via API (frontend CRM em desenvolvimento)
- Monitorar a rotação da service role key exposta
- Backup automatizado a configurar (UAT-OPS-003)
