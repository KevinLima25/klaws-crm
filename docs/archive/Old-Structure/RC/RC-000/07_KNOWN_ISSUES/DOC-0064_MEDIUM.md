# PROBLEMAS CONHECIDOS — MEDIUM

**Documento ID:** DOC-0064
**Nome:** MEDIUM_ISSUES
**Versão:** 1.0.0
**Status:** APPROVED

---

## ISM-001: Service role key não rotacionada

| Campo | Valor |
|-------|-------|
| **ID** | ISM-001 |
| **Título** | SUPABASE_SERVICE_ROLE_KEY não rotacionada |
| **Severidade** | MEDIUM |
| **Categoria** | Segurança |
| **Status** | Aberto |

### Descrição
A service role key do Supabase está em `crm/.env.local` com o valor original da criação do projeto. Esta chave dá acesso administrativo total ao banco, bypassando RLS.

### Impacto
Se exposta, permite acesso irrestrito a todos os dados e operações administrativas.

### Causa
Chave foi criada durante o setup inicial e nunca foi rotacionada.

### Mitigação Atual
`*.env.local` está no `.gitignore` — a chave não é commitada.

### Solução Definitiva
Rotacionar service_role key no painel Supabase (Settings > API) e atualizar `crm/.env.local`.

### Prioridade
Média

---

## ISM-002: n8n API key não rotacionada

| Campo | Valor |
|-------|-------|
| **ID** | ISM-002 |
| **Título** | n8n API key não rotacionada |
| **Severidade** | MEDIUM |
| **Categoria** | Segurança |
| **Status** | Aberto |

### Descrição
A `N8N_API_KEY` (JWT) está em `crm/.env.local`. Permite acesso à API do n8n.

### Impacto
Se exposta, permite gerenciar workflows e credenciais do n8n.

### Solução Definitiva
Gerar nova API key no n8n (Settings > API) e atualizar `crm/.env.local`.

### Prioridade
Média

---

## ISM-003: Tabelas faltantes no banco

| Campo | Valor |
|-------|-------|
| **ID** | ISM-003 |
| **Título** | Tabelas documentadas que não existem |
| **Severidade** | MEDIUM |
| **Categoria** | Banco de Dados |
| **Status** | Aberto |

### Descrição
As seguintes tabelas são referenciadas em documentação mas não existem no banco: `communications`, `document_uploads`, `employee_roles`, `reconciliation_rules`.

### Impacto
Funcionalidades de comunicação e documentos incompletas. Relatório RC-002 lista estas tabelas como pré-requisito.

### Causa
Estas tabelas foram identificadas como necessárias durante RC-002 mas nunca foram criadas em migrations.

### Solução Definitiva
Criar migrations para as tabelas faltantes com estrutura a definir.

### Prioridade
Média

---

## ISM-004: Anon key expõe schema OpenAPI

| Campo | Valor |
|-------|-------|
| **ID** | ISM-004 |
| **Título** | Anon key expõe schema do banco via OpenAPI |
| **Severidade** | MEDIUM |
| **Categoria** | Segurança |
| **Status** | Aberto |

### Descrição
A anon key do Supabase permite acessar o endpoint `/rest/v1/` que retorna o schema OpenAPI completo do banco (59 tabelas, colunas, tipos, relationships, RPCs).

### Impacto
Qualquer pessoa com a anon key (que é pública para o frontend) pode descobrir a estrutura completa do banco de dados.

### Causa
Comportamento padrão do Supabase/PostgREST.

### Mitigação Atual
Os dados retornados via anon key sem JWT são vazios (RLS filtra). Apenas o schema estrutural é exposto.

### Prioridade
Média

---

## ISM-005: Sem monitoramento e alertas

| Campo | Valor |
|-------|-------|
| **ID** | ISM-005 |
| **Título** | Sem sistema de monitoramento e alertas |
| **Severidade** | MEDIUM |
| **Categoria** | Infraestrutura |
| **Status** | Aberto |

### Descrição
O sistema não possui Prometheus, Grafana, Loki ou qualquer ferramenta de monitoramento. Alertas de falha ou indisponibilidade não existem.

### Impacto
Incidentes podem passar despercebidos até impacto no usuário.

### Causa
Projeto em fase de desenvolvimento. Monitoramento será implementado após aprovação.

### Solução Definitiva
Configurar Prometheus + Grafana (ou equivalente) para coleta de métricas e alertas.

### Prioridade
Média

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
