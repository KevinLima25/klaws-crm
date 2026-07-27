# REGRAS PARA AGENTES DE IA
**Documento:** DOC-0016
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Estabelecer as regras obrigatórias que agentes de IA (como Claude, GPT, etc.) devem seguir ao trabalhar no projeto KLAWS CRM.

## 2. REGRA FUNDAMENTAL

**Antes de qualquer ação, leia a documentação RC.**

Nenhum agente de IA pode modificar arquivos, criar código, ou sugerir alterações sem antes ter lido os documentos relevantes do RC Framework, especialmente:

1. `RC-000/01_GOVERNANCE/DOC-0001_GOVERNANCE_CHARTER.md` — Regras de governança
2. `RC-000/03_ARCHITECTURE/` — Documentos de arquitetura
3. `RC-000/08_CONVENTIONS/` — Convenções do projeto
4. `RC-000/09_CODING_STANDARD/` — Padrões de código
5. `RC-000/10_DATABASE/` — Schema e migrations
6. `crm/AGENTS.md` — Regras específicas do Next.js 16

## 3. REGRAS DE CONDUTA

### 3.1 Nunca modificar arquitetura aprovada sem processo formal
- Toda alteração arquitetural deve passar pelo processo de Change Control (DOC-0004)
- Propostas de mudança devem ser documentadas em documento formal
- Aprovação do Governance Board é obrigatória

### 3.2 Nunca adicionar funcionalidades não documentadas
- Toda funcionalidade deve estar documentada em algum RC
- Funcionalidades sem documento correspondente NÃO podem ser implementadas
- Stubs e interfaces vazias devem ser mantidos como estão, a menos que um documento as defina

### 3.3 Seguir Clean Architecture e DDD
- Módulos em `src/modules/` com separação clara: domain, application, infrastructure
- Ports (interfaces) em `application/contracts.ts`
- Adapters (implementações) em `infrastructure/`
- Regras de negócio em `domain/rules.ts` como pure functions
- Casos de uso em `application/use-cases.ts`

### 3.4 Documentar todas as alterações
- Toda modificação deve ser registrada no CHANGELOG.md
- Commits devem seguir o template DOC-0015
- Alterações de schema devem ter migration SQL correspondente

### 3.5 Nunca expor secrets
- Service role key, API keys e encryption keys NUNCA devem ser commitadas
- Apenas `.env.example` com placeholders pode ser versionado
- `*.env.local` e `infrastructure/.env` estão no .gitignore

### 3.6 Nunca remover RLS ou políticas de segurança
- Tabelas devem ter RLS habilitado
- Policies existentes não podem ser removidas sem justificativa documentada
- Toda nova tabela deve ter RLS + policies

## 4. REGRAS DE IMPLEMENTAÇÃO

### 4.1 Database
- Toda migration deve ser idempotente (`if not exists`, `on conflict do nothing`)
- Usar `timestamptz` para timestamps
- UUID primary keys com `gen_random_uuid()`
- Nomes de tabelas em snake_case

### 4.2 APIs
- Endpoints novos devem usar prefixo `/api/v1/`
- Formato de resposta: `{ data: ... }` para sucesso, `{ code, message }` para erro
- Validar inputs com Zod antes de processar
- Usar helpers `apiOk()` e `apiError()` para consistência

### 4.3 Autenticação
- Sempre usar `createClient()` do `@supabase/ssr` para rotas SSR
- Sempre validar sessão antes de operações sensíveis
- Service role key reservada para endpoints internos `/api/v1/internal/`

### 4.4 n8n Workflows
- Workflows devem usar Code node em vez de HTTP Request node (bug conhecido)
- `$input.all()` não funciona no runner JS — usar `items`
- Sempre tratar erros com try/catch nos Code nodes
- Webhooks precisam ser reativados pós-restart do container

## 5. REGRAS DE QUALIDADE

### 5.1 Testes
- Toda nova funcionalidade deve ter testes Vitest ou Playwright
- Testes unitários para regras de domínio (domain-rules)
- Testes de integração para repositórios
- Testes E2E para fluxos críticos (login, comunicação)

### 5.2 Código
- TypeScript estrito — sem `any` (exceto em catch handlers)
- Seguir padrões do `eslint-config-next`
- `next.config.ts` já foi verificado
- Componentes React usam Radix UI + Tailwind CSS v4

### 5.3 Commits
- Mensagens em português no formato `tipo(escopo): descrição`
- Commits atômicos (uma mudança por commit)
- Não commitar sem autorização explícita do usuário

## 6. REGRAS DE SEGURANÇA

### 6.1 Dados Sensíveis
- NUNCA logar tokens, senhas ou chaves de API
- NUNCA expor service_role key no client-side
- NUNCA armazenar secrets em arquivos versionados

### 6.2 Validação
- Validar todos os inputs de usuário
- Sanitizar dados antes de persistir
- Verificar permissões antes de operações

### 6.3 Auditoria
- Ações sensíveis devem ser registradas em `employee_audit_events`
- Sessões devem ser rastreáveis por ID

## 7. PROJETOS REFERENCIADOS NESTE DOCUMENTO

| Arquivo | Propósito |
|---------|-----------|
| `crm/AGENTS.md` | Regras específicas Next.js 16 + React 19 |
| `RC-000/03_ARCHITECTURE/` | Decisões arquiteturais |
| `RC-000/08_CONVENTIONS/` | Convenções de código |
| `RC-000/09_CODING_STANDARD/` | Padrões de codificação |
| `RC-000/10_DATABASE/` | Schema de banco de dados |
| `crm/package.json` | Dependências e scripts |
| `infrastructure/docker-compose.yml` | Serviços Docker |
