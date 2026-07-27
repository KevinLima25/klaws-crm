# ADR-003: Clean Architecture (Ports & Adapters)

**Documento ID:** DOC-0053
**Nome:** ADR_CLEAN_ARCH
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-003 |
| **Título** | Clean Architecture (Ports & Adapters) |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de uma arquitetura que isole regras de negócio de frameworks e infraestrutura, permitindo testabilidade e troca de implementações.

## PROBLEMA

Organizar o código de forma que mudanças em bibliotecas externas (Supabase, n8n, Google APIs) não afetem as regras de negócio.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Clean Architecture | Isolamento total, testável | Mais camadas, boilerplate |
| MVC tradicional | Simples, conhecido | Lógica de negócio acoplada ao framework |
| Feature-first | Organizado por funcionalidade | Pode misturar conceitos |
| Service Layer | Camada de serviços clara | Pode virar god services |

## DECISÃO

**Adotar Clean Architecture com Ports & Adapters.**

## JUSTIFICATIVA

- Isolamento de regras de negócio (domain) de frameworks
- Interfaces (ports) permitem trocar implementações sem impacto
- Casos de uso (application) orquestram o fluxo
- Adaptadores (infrastructure) implementam detalhes técnicos
- Testabilidade: domain e application testáveis sem infraestrutura

## ESTRUTURA

```
module/
├── application/   # Casos de uso, contratos, autenticação
├── domain/        # Regras de negócio, entidades
├── infrastructure/ # Implementações concretas (repositories, adapters)
├── api/           # Helpers HTTP
├── schemas/       # Validação
└── types/         # Tipos TypeScript
```

## CONSEQUÊNCIAS

- Positivas: Código modular, testável, adaptável
- Negativas: Mais arquivos/diretórios, curva de aprendizado

---

## REFERÊNCIAS

- `src/modules/` — 7 módulos implementados
- ARCHITECTURE_BASELINE.md (Seção 6)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
