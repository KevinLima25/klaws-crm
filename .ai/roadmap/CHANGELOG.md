# CHANGELOG — KLAWS CRM

## 2026-07-23 — Sprint 3.2 — Consolidação da Documentação

### Documentos atualizados

#### `STATUS.md` (raiz)
- Reescrito com estado real de todos os módulos
- Adicionadas seções: Frontend, Backend, Conciliação, OCR, n8n, Infraestrutura Docker, Comunicação (Fase 4)
- Adicionado histórico de sprints e observações técnicas

#### `README.md` (raiz)
- Removida referência a "chatbot com IA" e "Gemini AI" como chatbot
- Substituído por "IA (triagem, agendamento, OCR, roteamento inteligente)"
- Arquitetura reflete fluxo real: CRM Chat com IA Agent (Gemini 3.6 Flash), Calendar tools, OCR routing, memory
- Roadmap unificado com sprints UX/INFRA corretos
- Estrutura de pastas reflete diretório canônico `infrastructure/`
- Removidos scripts legados sprint*.js do fluxo principal

#### `TODO_NEXT.md` (raiz)
- Substituído backlog antigo (Fase 2) por Sprint 3.2 atual e Sprint 4.0 planejado
- Adicionado escopo detalhado do Communication Module

#### `.ai/ARCHITECTURE.md`
- Adicionada seção dedicada "IA — REGRAS RESTRITIVAS" (triagem exclusiva, sem consulta a sistemas)
- Removido Telegram dos DOMÍNIOS
- Cargos atualizados com IDs numéricos reais (11, 28, 30, 31, 40, 42, 46, 48, 50, 57)
- Fluxo de comunicação reforçado com restrições absolutas

#### `.ai/ROADMAP_AUTONOMO.md`
- Sprint 3.2 marcado como atual
- UX 3.1/3.2 movidos para após INFRA 3.3
- Sprint 4.0 definido como "Communication Module"
- Removido escopo de arquitetura da Fase 4 (já documentado em ARCHITECTURE.md)

#### `CHANGELOG.md`
- Adicionada entrada Sprint 3.2 com detalhamento por arquivo

## 2026-07-23 — Documentação de Arquitetura e Contrato

### Arquivos alterados

#### `.ai/ARCHITECTURE.md`
- Adicionado fluxo de comunicação: IA realiza exclusivamente triagem (CPF/Matrícula → Setor → Fila → Posição → Handoff)
- Adicionado WhatsApp Oficial: atendimento distribuído por fila, conversas encerradas retornam para fila
- Adicionado WhatsApp Individual: cada funcionário com número próprio, líder gerencia disponibilidade
- Adicionado SLA: contagem inicia após atribuição, alerta em 10 min sem resposta
- Adicionada regra de atualização do Dashboard: nunca apagar última versão, validar antes de substituir
- Adicionado Histórico: Supabase (mensagens/auditoria/metadados) + Google Drive (arquivos)
- Adicionado modelo de Permissões: exclusivamente por cargo, escopos SELF/SECTOR/GLOBAL/TECHNICAL_GLOBAL
- Adicionado mapeamento de Cargos x Escopos (8 cargos)
- Adicionado perfil SUPER ADMIN (técnico, não operacional)
- Adicionada regra de Timeline: somente Líder e superiores
- Adicionado Isolamento de Dados: funcionário nunca vê clientes de outro funcionário
- Adicionada Arquitetura Monocliente: Cartão de Todos Campinas Sul, sem multiempresa

#### `.ai/CONTRACT.md`
- Adicionada REGRA 24 — Fluxo de Atendimento (IA)
- Adicionada REGRA 25 — WhatsApp (Oficial + Individual)
- Adicionada REGRA 26 — SLA
- Adicionada REGRA 27 — Dashboard
- Adicionada REGRA 28 — Permissões e Cargos (escopos, mapeamento, SUPER ADMIN)
- Adicionada REGRA 29 — Timeline
- Adicionada REGRA 30 — Isolamento de Dados
- Adicionada REGRA 31 — Arquitetura Monocliente

#### `.ai/PROJECT_STATE.md`
- Versão atualizada para 3.2
- Infraestrutura marcada como migrada (INFRA 3.3 concluído)
- Status atualizado com documentação de arquitetura

#### `.ai/QUALITY_GATE.md`
- Adicionados critérios: Permissões, SLA, Dashboard, Infraestrutura
- Resultado atualizado para INFRA 3.3
- Removida referência a Review Gate UX 2.3

#### `.ai/ROADMAP_AUTONOMO.md`
- INFRA 3.3 marcado como concluído
- Adicionado escopo estimado da Fase 4

#### `.ai/sprints/ORDEM_DE_EXECUCAO.md`
- INFRA 3.3 marcado como concluído

#### `infrastructure/docker-compose.yml`
- Corrigido healthcheck do CRM ( `/api/health` → `/login` )
