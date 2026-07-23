# KLAWS CRM — Próximas Tarefas (Priorizadas)

## 🔴 Sprint 3.2 — Consolidação da Documentação (Atual)

- [x] STATUS.md reescrito com estado real dos módulos
- [x] README.md atualizado com arquitetura, fluxo e stack atuais
- [x] TODO_NEXT.md reescrito com prioridades reais
- [x] ARCHITECTURE.md consolidado com regras de IA, cargos (IDs), SUPER ADMIN
- [x] ROADMAP_AUTONOMO.md atualizado com Sprint 3.2 e Sprint 4.0
- [x] CHANGELOG.md populado com histórico
- [x] Revisão cruzada final de todos os documentos
- [x] Commit organizado

## 🔴 Sprint 4.0 — Communication Module (Próximo, aguardando autorização)

Não iniciar sem autorização explícita do usuário.

Escopo:
- Fluxo de atendimento com IA (triagem + fila)
- WhatsApp Oficial (fila) e Individual
- SLA (10 min sem resposta → alerta)
- Dashboard com regra de atualização validada
- Permissões por cargo (SELF/SECTOR/GLOBAL/TECHNICAL_GLOBAL)
- Histórico (Supabase + Google Drive)
- Timeline para Líder+
- Isolamento de dados entre funcionários
- SUPER ADMIN

## 🟡 Backlog Técnico

1. Autenticar WAHA Session (scan QR code)
2. Google Calendar OAuth redirect
3. Timeline pagination (cursor pagination futuro)
4. Mover Secrets para Docker Secrets
5. Healthchecks adicionais nos containers
6. Limpeza scripts debug legados da raiz (sprint*.js)
