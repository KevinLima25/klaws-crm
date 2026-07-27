# ADR-001: Supabase como Backend as a Service

**Documento ID:** DOC-0051
**Nome:** ADR_SUPABASE_BAS
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-001 |
| **Título** | Supabase como Backend as a Service |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de um backend completo com banco de dados, autenticação, armazenamento de arquivos e API REST, sem a complexidade de gerenciar servidores próprios.

## PROBLEMA

Escolher um BaaS que atenda aos requisitos do CRM: PostgreSQL, autenticação, storage, REST API, escalabilidade e baixo custo operacional.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Supabase | PostgreSQL nativo, Auth completo, Storage, PostgREST, plano gratuito generoso | Vendor lock-in parcial (pode ser self-hosted) |
| Firebase (Google) | Maturo, escalável | Firestore (NoSQL), não PostgreSQL |
| Appwrite | Open-source, self-hosted | Menos maturo, comunidade menor |
| Backend próprio (Node + Postgres) | Controle total | Alto custo de desenvolvimento e manutenção |

## DECISÃO

**Adotar Supabase como BaaS principal.**

## JUSTIFICATIVA

- PostgreSQL nativo (SQL padrão, migrations, RLS)
- Autenticação integrada (email/senha, JWT, SSR cookies)
- Storage para arquivos (avatares, documentos)
- PostgREST (API REST automática para todas as tabelas)
- Plano gratuito suficiente para desenvolvimento e piloto
- Possibilidade de self-hosted (Supabase Stack) se necessário

## CONSEQUÊNCIAS

- Positivas: Time reduzido de desenvolvimento, zero operação de banco
- Negativas: Dependência de serviço cloud, latência de rede (~40ms)

## IMPACTOS

| Área | Impacto |
|------|---------|
| Arquitetura | Define toda a stack de dados |
| Desenvolvimento | Acelera CRUD (PostgREST automático) |
| Operação | Sem gerenciamento de banco |

---

## REFERÊNCIAS

- `crm/.env.local` — Configuração do projeto
- ARCHITECTURE_BASELINE.md (Seção 5, 7)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
