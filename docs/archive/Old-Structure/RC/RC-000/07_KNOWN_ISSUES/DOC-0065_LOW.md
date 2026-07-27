# PROBLEMAS CONHECIDOS — LOW

**Documento ID:** DOC-0065
**Nome:** LOW_ISSUES
**Versão:** 1.0.0
**Status:** APPROVED

---

## ISL-001: Documentação RC/ vazia

| Campo | Valor |
|-------|-------|
| **ID** | ISL-001 |
| **Título** | RC/RC-000 a RC/RC-005 com placeholders vazios |
| **Severidade** | LOW |
| **Categoria** | Documentação |
| **Status** | Aberto |

### Descrição
Os diretórios `RC/RC-000` a `RC/RC-005` contêm centenas de arquivos placeholder com 0 bytes de conteúdo. A documentação oficial (governança, arquitetura, business rules, etc.) foi criada apenas nos diretórios da raiz do projeto (`RC-000`, `RC-001`, etc.).

### Impacto
Inconsistência na localização da documentação oficial.

### Causa
Estrutura RC foi criada com placeholders que nunca foram preenchidos.

### Solução Definitiva
Migrar conteúdo dos diretórios raiz para `RC/RC-000` a `RC/RC-005`.

### Prioridade
Baixa

---

## ISL-002: Documentação de teste incompleta

| Campo | Valor |
|-------|-------|
| **ID** | ISL-002 |
| **Título** | Documentação de testes automatizados incompleta |
| **Severidade** | LOW |
| **Categoria** | Documentação |
| **Status** | Aberto |

### Descrição
Testes unitários (Vitest) e E2E (Playwright) têm cobertura limitada. Scripts de homologação em `crm/scripts/` estão documentados apenas via código.

### Impacto
Dificuldade em manter e expandir a suíte de testes.

### Prioridade
Baixa

---

## ISL-003: KPIs não mensuráveis

| Campo | Valor |
|-------|-------|
| **ID** | ISL-003 |
| **Título** | KPIs documentados como placeholders |
| **Severidade** | LOW |
| **Categoria** | Documentação |
| **Status** | Aberto |

### Descrição
O documento `RC-003/KPIS.md` contém apenas "Tempo de resposta, disponibilidade, erros, sucesso dos fluxos." sem métricas específicas, metas ou formas de medição.

### Impacto
Impossibilidade de avaliar objetivamente a qualidade do sistema.

### Solução Definitiva
Detalhar cada KPI com: fórmula de cálculo, meta, periodicidade, origem dos dados.

### Prioridade
Baixa

---

## ISL-004: n8n SQLite sem replicação

| Campo | Valor |
|-------|-------|
| **ID** | ISL-004 |
| **Título** | n8n utiliza SQLite sem replicação |
| **Severidade** | LOW |
| **Categoria** | Infraestrutura |
| **Status** | Aberto |

### Descrição
O n8n armazena workflows, credenciais e execuções em SQLite. Este banco não suporta concorrência nem replicação.

### Impacto
Risco de perda de dados em falha de disco. Sem alta disponibilidade.

### Mitigação
Backup periódico do `database.sqlite` via scripts de backup.

### Solução Definitiva
Migrar n8n para PostgreSQL em produção.

### Prioridade
Baixa

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
