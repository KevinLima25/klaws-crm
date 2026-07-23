# PROMPT MESTRE — EXECUÇÃO AUTÔNOMA DO ROADMAP UX

Leia, nesta ordem:

1. `.ai/foundation/01_ENGINEERING_STANDARDS.md`
2. `.ai/architecture/ARCHITECTURE.md`
3. `.ai/roadmap/PROJECT_STATE.md`
4. `.ai/foundation/PENDENCIAS_EXECUCAO_AUTONOMA.md`
5. `.ai/roadmap/ROADMAP_AUTONOMO.md`
6. `.ai/foundation/AUTONOMOUS_MODE.md`
7. `.ai/foundation/SPRINT_EXECUTION.md`

Execute, em ordem obrigatória:

1. `.ai/obsolete/UX_1.1.md`
2. `.ai/obsolete/UX_1.2.md`
3. `.ai/obsolete/UX_2.0.md`

Não pedir aprovação entre os sprints.

Ao concluir cada sprint:
- validar;
- corrigir falhas dentro do escopo;
- atualizar documentação;
- gerar commit exclusivo;
- registrar resumo;
- iniciar o próximo.

Todas as dúvidas, decisões, SQL manual, configurações externas, credenciais ausentes e ações de produção devem ser acumuladas em:

`.ai/foundation/PENDENCIAS_EXECUCAO_AUTONOMA.md`

Somente após concluir todos os sprints possíveis, apresentar um único bloco:

`PENDÊNCIAS PARA DECISÃO DO USUÁRIO`

Interromper apenas em caso de:
- risco de perda de dados;
- segredo exposto;
- necessidade de alterar 01_ENGINEERING_STANDARDS;
- alteração irreversível em produção;
- migration destrutiva;
- bloqueio técnico essencial;
- testes críticos sem correção segura.

Restrições:
- não alterar regras de negócio;
- não alterar arquitetura central;
- não aplicar SQL em produção;
- não expor credenciais;
- não pular sprint;
- não misturar sprints no mesmo commit;
- preservar o agente de Agenda;
- fazer backup de workflows n8n antes de alterações;
- atualizar `.ai/roadmap/PROJECT_STATE.md`, `.ai/roadmap/TODO_NEXT.md` e `.ai/roadmap/STATUS.md` quando aplicável.

Entrega final:
1. sprints concluídos;
2. commits;
3. arquivos principais;
4. testes/builds;
5. pendências consolidadas;
6. SQL ou ações manuais;
7. itens para revisão arquitetural;
8. ponto exato onde o roadmap parou.

Comece por `.ai/obsolete/UX_1.1.md`.
