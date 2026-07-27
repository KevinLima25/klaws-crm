# ADR-002: Next.js 16 como Framework Web

**Documento ID:** DOC-0052
**Nome:** ADR_NEXTJS
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-002 |
| **Título** | Next.js 16 como Framework Web |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de um framework web moderno que suporte SSR, SPA, API Routes integradas e TypeScript.

## PROBLEMA

Escolher o framework frontend/backend que atenda aos requisitos de performance, SEO, desenvolvimento e manutenibilidade.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Next.js 16 | React 19, App Router, SSR, API Routes, comunidade | Server Components complexos no início |
| Remix | SSR first, nested routes | Menos maturidade que Next.js |
| Vite + React | Simples, rápido | Sem SSR nativo, sem API Routes |
| Nuxt (Vue) | Similar ao Next.js | Time com mais experiência React |

## DECISÃO

**Adotar Next.js 16 + React 19 + TypeScript.**

## JUSTIFICATIVA

- App Router com suporte nativo a SSR e Server Components
- API Routes integradas (BFF — Backend for Frontend)
- TypeScript strict mode
- Comunidade grande, ecossistema maduro (shadcn/ui, Radix, Tailwind)
- Time com experiência Next.js/React

## CONSEQUÊNCIAS

- Positivas: SSR para performance e SEO, API Routes simplificam o backend
- Negativas: Node.js 20 no container (sem suporte nativo WebSocket)

---

## REFERÊNCIAS

- `next.config.ts` — Configuração
- `tsconfig.json` — TypeScript strict mode
- `package.json` — next@16.2.10, react@19.2.4

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
