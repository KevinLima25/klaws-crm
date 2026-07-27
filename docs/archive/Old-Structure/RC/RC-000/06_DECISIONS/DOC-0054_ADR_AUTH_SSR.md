# ADR-004: Autenticação via Supabase SSR (Cookies)

**Documento ID:** DOC-0054
**Nome:** ADR_AUTH_SSR
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-004 |
| **Título** | Autenticação via Supabase SSR (Cookies) |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de autenticação segura para o Next.js, com suporte a Server-Side Rendering e middleware.

## PROBLEMA

Escolher a estratégia de autenticação que funcione com Next.js SSR e Supabase, garantindo segurança e boa experiência do usuário.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Supabase SSR (cookies) | Nativo Supabase, SSR, middleware | Complexidade inicial de setup |
| Bearer JWT (client-side) | Simples | Não funciona com SSR, menos seguro |
| NextAuth.js | Maturo, muitos providers | Mais uma dependência, configuração extra |

## DECISÃO

**Adotar Supabase SSR com cookies httpOnly.**

## JUSTIFICATIVA

- Integração nativa com Supabase (createServerClient)
- Cookies httpOnly seguros contra XSS
- Suporte a Server Components e Route Handlers
- Middleware para redirecionamento e proteção de rotas
- Refresh automático de sessão

## ARQUITETURA

```
Browser ⇄ Next.js (middleware) → createClient() SSR → Supabase Auth
                               ↕
                          Cookies (access_token + refresh_token)
```

## CONSEQUÊNCIAS

- Positivas: Autenticação segura, SSR funcional
- Negativas: Configuração adicional de cookies no middleware
- Impacto: APIs do CRM que exigem cookie de sessão (Bearer token não funciona)

---

## REFERÊNCIAS

- `src/lib/supabase/server.ts` — Cliente SSR
- `src/lib/supabase/middleware.ts` — Middleware
- `src/proxy.ts` — Middleware de segurança

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
