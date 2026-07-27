# REGRAS DE NEGÓCIO — USUÁRIOS E AUTENTICAÇÃO

**Documento ID:** DOC-0032
**Nome:** USERS_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para gestão de usuários e autenticação no KLAWS CRM.

---

## REGRA USR-001: CRIAÇÃO DE USUÁRIO

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Criar um novo usuário no sistema |
| **Pré-condições** | Usuário autenticado com cargo GERENTE ou ASSISTENTE FINANCEIRO |
| **Fluxo principal** | 1. POST /api/create-user com email, name, cargo, password<br/>2. Sistema cria usuário no Supabase Auth<br/>3. Sistema cria profile inicial<br/>4. Sistema busca funcionário por email para vincular cargo |
| **Regra de senha** | Se password não fornecido, usar formato: `{email_local}Kl@ws2026` |
| **Exceções** | Email já registrado → erro "User already registered" |
| **Restrições** | Email deve ser único no Supabase Auth |

---

## REGRA USR-002: AUTENTICAÇÃO (LOGIN)

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Autenticar usuário no sistema |
| **Pré-condições** | Usuário possui conta no Supabase Auth |
| **Fluxo principal** | 1. Usuário envia email + password<br/>2. Supabase Auth valida credenciais<br/>3. Sistema retorna JWT access_token + refresh_token<br/>4. Sistema seta cookies de sessão (httpOnly) |
| **Fluxo alternativo** | Credenciais inválidas → HTTP 400, "Invalid login credentials" |
| **Restrições** | 3 tentativas falhas podem levar a bloqueio temporário (Supabase) |

---

## REGRA USR-003: LOGOUT

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Encerrar sessão do usuário |
| **Fluxo principal** | 1. Usuário solicita logout<br/>2. Sistema limpa cookies de sessão<br/>3. Resposta HTTP 204 No Content |
| **Pós-condições** | Usuário redirecionado para /login |

---

## REGRA USR-004: CRIAÇÃO AUTOMÁTICA DE PERFIL

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Criar profile automaticamente após signup |
| **Trigger** | `on_auth_user_created` — AFTER INSERT ON auth.users |
| **Fluxo** | 1. Trigger chama `handle_new_user()`<br/>2. Cria registro na tabela `profiles` com id = auth.uid() |
| **Restrições** | Profile deve existir para qualquer acesso ao sistema |

---

## REGRA USR-005: RECUPERAÇÃO DE SENHA

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Permitir que usuário redefina senha |
| **Implementação** | `POST /api/v1/profile/password`<br/>Requer userId + nova senha (mínimo 6 caracteres) |
| **Autorização** | Apenas usuário autenticado pode alterar própria senha |

---

## REGRA USR-006: LINK AUTH → FUNCIONÁRIO

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Vincular usuário auth a um funcionário (employee) |
| **Tabela** | `employee_auth_links` |
| **Regra** | 1. Um funcionário pode ter no máximo 1 auth_user_id ativo<br/>2. O vínculo é único (employee_id único, auth_user_id único) |
| **Autorização** | Apenas GERENTE e ASSISTENTE FINANCEIRO |

---

## CRITÉRIOS DE ACEITE

- 4 usuários de homologação criados e funcionais
- Login inválido retorna HTTP 400
- Login válido retorna HTTP 200 com JWT
- Logout retorna HTTP 204

---

## REFERÊNCIAS

- DOMAIN: `src/modules/employee/domain/rules.ts`
- API: `src/app/api/create-user/route.ts`
- API: `src/app/api/profile/password/route.ts`
- MIGRATION: `00001_initial.sql`, `00012_employee_core.sql`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
