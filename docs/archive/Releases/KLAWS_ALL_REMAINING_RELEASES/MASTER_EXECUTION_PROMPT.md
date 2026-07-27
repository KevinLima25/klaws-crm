# MASTER EXECUTION PROMPT — KLAWS CRM

Execute rigorosamente nesta ordem:

1. 010.1A Documents Database & Storage
2. 010.1B Documents Backend, Drive & OCR
3. 010.1C Documents Frontend, Tests & Execution
4. 011 Scheduling Architecture
5. 011.1A Scheduling Database & Rules
6. 011.1B Scheduling Backend & Calendar
7. 011.1C Scheduling Frontend & Execution
8. 012 PIX & Reconciliation Architecture
9. 012.1A Reconciliation Database & Ingestion
10. 012.1B Reconciliation Engine
11. 012.1C Reconciliation Frontend & Execution
12. 013 Dashboards & Analytics Architecture
13. 013.1A Analytics Database & Metrics
14. 013.1B Analytics Backend & Refresh
15. 013.1C Analytics Frontend & Execution
16. 014 Hardening, Deploy & Observability Architecture
17. 014.1A Security Hardening
18. 014.1B Deploy, Backup & Observability
19. 014.1C Release Candidate & Go Live

## Procedimento por pacote
1. Ler todos os arquivos.
2. Confirmar dependências.
3. Analisar o repositório real.
4. Adaptar apenas imports, aliases, FKs, nomes físicos e integrações técnicas.
5. Não alterar regras de domínio.
6. Implementar.
7. Executar lint, typecheck, testes e build.
8. Corrigir erros da etapa.
9. Criar o commit previsto.
10. Registrar hash, arquivos, migrations, testes e conflitos.
11. Avançar somente após validação.

## Regras globais
- single tenant e uma implantação por franquia;
- matrícula imutável;
- funcionário separado de usuário autenticado;
- RBAC somente por cargo;
- SUPER ADMIN técnico;
- autorização no backend;
- arquivos pesados no Google Drive;
- metadados no Supabase;
- documentos nunca sobrescritos;
- OCR/IA preservam original;
- baixa confiança exige revisão humana;
- IA apenas faz triagem na Comunicação;
- após atendimento humano, IA não responde;
- agendamento exige consulta ao Google Calendar;
- 08:00–11:30 e 13:45–17:30;
- slots de 30 minutos;
- máximo 10 agendamentos por dia;
- conflito: 3 horários no próximo dia útil;
- conciliação somente PIX/TED;
- simplificado exige revisão;
- auditoria e idempotência;
- não ocultar falhas parciais;
- não decidir silenciosamente.

## Parada obrigatória
Interromper e relatar:
- conflito de migration;
- risco de perda de dados;
- ausência de credencial;
- backup ou restauração falhando;
- RLS insegura;
- permissão individual;
- teste crítico, build ou rollback falhando.

## Go Live
Somente com:
- todos os releases concluídos;
- migrations validadas;
- RLS/RBAC aprovados;
- backup válido;
- restauração testada;
- health/readiness verdes;
- smoke tests verdes;
- integrações validadas;
- checklist concluído;
- autorização explícita do responsável.

## Relatório final
Entregar releases concluídos, arquivos, migrations, adaptações, conflitos,
lint, typecheck, build, testes, smoke tests, backups, restauração,
observabilidade, hashes de commits, status do RC e decisão GO/NO-GO.

Não invente resultados. Não declare sucesso sem evidência.
