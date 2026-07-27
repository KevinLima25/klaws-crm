# PROCESSO DE GESTÃO DE MUDANÇAS

**Documento ID:** DOC-0004
**Nome:** CHANGE_CONTROL
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Estabelecer o processo formal para gestão de mudanças no projeto KLAWS CRM, garantindo que toda alteração seja rastreada, aprovada e documentada antes da implementação.

---

## ESCOPO

Aplica-se a qualquer alteração em:
- Arquitetura do sistema
- Código fonte
- Banco de dados (esquema, migrações, RLS)
- APIs (contratos, endpoints, respostas)
- Integrações externas
- Regras de negócio
- Documentação oficial
- Infraestrutura
- CI/CD
- Segurança

---

## CLASSIFICAÇÃO DE MUDANÇAS

| Tipo | Descrição | Exemplo | Aprovação Necessária |
|------|-----------|---------|---------------------|
| **CRITICAL** | Altera arquitetura, segurança ou integrações core | Substituir Supabase, mudar auth | Pleno (Arquitetura + Implementação + Homologação) |
| **HIGH** | Altera regras de negócio ou APIs públicas | Novo endpoint, nova policy RLS | Liderança técnica |
| **MEDIUM** | Altera implementação sem quebrar contratos | Refatoração, novo componente | Code review |
| **LOW** | Correções sem impacto funcional | Typo, ajuste de estilo | Autorresponsável |

---

## FLUXO DE MUDANÇAS

```
1. IDENTIFICAÇÃO
   ├── Detecção de problema
   ├── Nova funcionalidade requisitada
   └── Melhoria identificada
        │
        ▼
2. AVALIAÇÃO DE IMPACTO
   ├── Arquitetura: afetada? → CRITICAL
   ├── Banco: migration necessária?
   ├── APIs: contrato alterado?
   ├── Integrações: afetadas?
   └── Documentação: atualizar?
        │
        ▼
3. APROVAÇÃO
   ├── CRITICAL → Aprovação do Arquiteto + Implementador
   ├── HIGH → Aprovação do líder técnico
   ├── MEDIUM → Code review
   └── LOW → Auto-aprovado
        │
        ▼
4. ATUALIZAÇÃO DOCUMENTAL
   ├── Documentar a mudança
   ├── Atualizar documentos afetados
   └── Registrar no histórico
        │
        ▼
5. IMPLEMENTAÇÃO
   ├── Desenvolvimento
   ├── Testes unitários
   └── Build
        │
        ▼
6. HOMOLOGAÇÃO
   ├── Testes funcionais
   ├── Testes de regressão
   └── Evidências
        │
        ▼
7. REGISTRO
   ├── Commit message padronizada
   ├── Changelog atualizado
   └── Documentação finalizada
```

---

## REGRAS OBRIGATÓRIAS

1. **Nenhuma implementação sem documentação** — Todo código alterado deve ter seu documento correspondente atualizado.
2. **Nenhuma alteração arquitetural sem aprovação** — Mudanças em ARCHITECTURE_BASELINE.md exigem aprovação formal.
3. **Nenhuma migration editada** — Migrações aplicadas são imutáveis. Correções em novas migrations.
4. **Commits atômicos** — Cada commit deve representar uma única alteração lógica.
5. **Rastreabilidade** — Toda alteração deve poder ser rastreada até um documento, issue ou decisão.

---

## EXCEÇÕES

1. **Emergency Fix** — Correções críticas de segurança ou produção podem ser implementadas sem aprovação prévia, mas devem ser documentadas em até 24 horas.
2. **Refatorações sem impacto funcional** — Mudanças que não alteram comportamento visível podem ser aprovadas apenas com code review.

---

## DOCUMENTAÇÃO DE MUDANÇAS

Toda mudança deve ser registrada com:
- ID único (referência ao commit ou documento)
- Data e hora
- Responsável
- Tipo (CRITICAL, HIGH, MEDIUM, LOW)
- Descrição da mudança
- Motivo
- Impacto
- Documentos afetados
- Status (pending, approved, implemented, homologated)

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- DOC-0003: Version Policy
- DOC-0006: Approval Process
- ARCHITECTURE_BASELINE.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
