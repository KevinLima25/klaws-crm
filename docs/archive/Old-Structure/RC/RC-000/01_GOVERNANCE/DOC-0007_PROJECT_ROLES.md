# PAPÉIS E RESPONSABILIDADES

**Documento ID:** DOC-0007
**Nome:** PROJECT_ROLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os papéis, responsabilidades e autoridades dentro do projeto KLAWS CRM, assegurando que cada atividade possua um responsável claro.

---

## PAPÉIS DO PROJETO

### Arquiteto de Software
**Responsabilidades:**
- Definir e manter a arquitetura do sistema
- Garantir conformidade com padrões técnicos
- Aprovar mudanças arquiteturais
- Manter ARCHITECTURE_BASELINE.md
- Decisões estruturais

**Autoridade:** Pode bloquear qualquer implementação que viole a arquitetura aprovada.

### Implementador
**Responsabilidades:**
- Desenvolver código conforme especificado
- Realizar correções e refatorações
- Executar testes técnicos
- Seguir padrões e convenções do projeto

**Autoridade:** Pode implementar mudanças aprovadas sem autorização adicional.

### Corretor
**Responsabilidades:**
- Corrigir bugs e defeitos apontados pelo Auditor
- Não alterar arquitetura ou adicionar funcionalidades
- Executar testes de regressão

**Autoridade:** Limitada a correções dentro do escopo do relatório de auditoria.

### Homologador (UAT)
**Responsabilidades:**
- Executar testes funcionais
- Registrar evidências
- Validar comportamento do sistema
- Emitir parecer de aprovação/reprovação

**Autoridade:** Pode bloquear avanço para próxima fase se testes falharem.

### Auditor
**Responsabilidades:**
- Comparar implementação contra documentação oficial
- Identificar divergências
- Classificar violações por gravidade
- Emitir relatório de auditoria

**Autoridade:** Independente, reporta diretamente à governança.

### GO/NO-GO Authority
**Responsabilidades:**
- Decisão final sobre liberação para produção
- Análise de todas as evidências das fases anteriores
- Emissão do certificado de liberação

**Autoridade:** Decisão final e vinculante. Nenhuma publicação pode ocorrer sem aprovação.

### Gestor de Documentação
**Responsabilidades:**
- Manter estrutura documental
- Garantir consistência entre documentos
- Atualizar índices e referências cruzadas
- Preservar histórico

**Autoridade:** Pode recusar documentos que não sigam os templates estabelecidos.

---

## MATRIZ RACI

| Atividade | Arquiteto | Implementador | Corretor | Homologador | Auditor | GO/NO-GO |
|-----------|-----------|---------------|----------|-------------|---------|----------|
| Definir arquitetura | R | C | C | I | I | A |
| Implementar funcionalidade | C | R | — | I | I | I |
| Corrigir defeito | I | C | R | C | I | I |
| Executar testes | I | C | C | R | I | I |
| Auditar conformidade | I | I | I | I | R | I |
| Aprovar release | I | I | I | C | C | R |
| Manter documentação | C | C | C | I | I | A |

R = Responsável | A = Aprovador | C = Consultado | I = Informado

---

## PAPÉIS NO SISTEMA (RBAC)

O sistema KLAWS CRM define 12 roles funcionais:

| Role | Nível | Descrição |
|------|-------|-----------|
| super_admin | Máximo | Acesso irrestrito a todas as funcionalidades |
| gerente | Alto | Gestão de equipe, atribuições, comunicação |
| conciliador | Médio | Conciliação financeira e documentos |
| assistente_financeiro | Médio | Operações financeiras básicas |
| lider_vendas | Médio | Gestão de vendas e clientes |
| coordenador_vendas | Médio | Coordenação de vendas |
| assessor_parcerias | Médio | Gestão de parcerias |
| lider_cobranca | Médio | Gestão de cobrança |
| auxiliar_cobranca | Baixo | Operações de cobrança |
| pos_vendas | Baixo | Pós-venda e suporte |
| assessor_expansao | Médio | Expansão e prospecção |
| uat_role | — | Role de testes |

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- DOC-0006: Approval Process
- DOC-0008: Responsibilities
- RC-000/12_SECURITY: DOC-0012_SECURITY.md (RBAC detalhado)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
