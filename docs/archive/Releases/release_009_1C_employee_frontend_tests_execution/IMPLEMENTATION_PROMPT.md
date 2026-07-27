# Prompt oficial unificado — Release 009.1

Implemente integralmente o módulo de Funcionários usando:

1. Release 009 — Employee Architecture;
2. Release 009.1A — Employee Database & Security;
3. Release 009.1B — Employee Backend & Authentication;
4. Release 009.1C — Employee Frontend, Tests & Execution.

OBJETIVO

Executar toda a vertical slice do módulo de Funcionários em uma única sequência coordenada, sem criar arquitetura própria.

REGRAS INEGOCIÁVEIS

- separar funcionário de usuário autenticado;
- matrícula interna única, imutável e não reutilizável;
- permissões exclusivamente por cargo;
- nenhuma exceção por usuário ou e-mail;
- SUPER ADMIN exclusivamente técnico;
- mudanças organizacionais preservam histórico;
- desligamento ou desativação revoga sessões;
- autorização sempre validada no backend;
- escopo organizacional obrigatório;
- interromper e reportar lacunas em vez de assumir.

ANTES DE IMPLEMENTAR

1. revisar estrutura real;
2. confirmar Next.js, Supabase, Zod e testes;
3. localizar modelo oficial de auditoria;
4. localizar integração atual com Comunicação;
5. ajustar apenas FKs, imports, aliases e integração técnica;
6. não alterar regras de domínio.

ETAPA 1 — BANCO E SEGURANÇA

- revisar e aplicar migration;
- conectar auth_user_id ao Supabase Auth;
- completar RLS;
- criar seeds de roles e permissions;
- validar matrícula imutável;
- validar atribuição ativa única;
- validar desligamento e revogação;
- criar commit:

feat(employee): add employee database and security

ETAPA 2 — BACKEND E RBAC

- completar repositório;
- implementar busca;
- casos de uso;
- autenticação;
- contexto do funcionário;
- resolução de permissões;
- escopo organizacional;
- endpoints;
- auditoria;
- criar commit:

feat(employee): implement employee backend and rbac

ETAPA 3 — SESSÕES E COMUNICAÇÃO

- implementar registro e revogação de sessões;
- integrar MFA preparado;
- invalidar acesso após desligamento;
- integrar regras com Comunicação;
- impedir atuação fora do cargo e escopo;
- criar commit:

feat(employee): add employee sessions and communication policies

ETAPA 4 — FRONTEND

- completar listagem e busca;
- detalhe;
- perfil;
- autenticação;
- atribuição;
- histórico;
- equipes;
- permissões efetivas;
- sessões;
- auditoria;
- estados de erro e acesso negado;
- criar commit:

feat(employee): implement employee workspace

ETAPA 5 — TESTES E VALIDAÇÃO

- unitários;
- integração;
- E2E;
- RLS;
- RBAC;
- hierarquia;
- sessões;
- desligamento;
- integração com Comunicação;
- lint;
- typecheck;
- build;
- criar commit:

test(employee): validate employee vertical slice

CRITÉRIOS DE APROVAÇÃO

- auth user sem funcionário ativo não opera;
- matrícula não muda;
- permissões vêm somente do cargo;
- escopo é aplicado;
- sessões podem ser revogadas;
- desligamento bloqueia imediatamente;
- Comunicação respeita permissões;
- SUPER ADMIN não ganha operação implícita;
- auditoria registra eventos críticos;
- testes críticos passam.

RESULTADO FINAL

Informe:
- arquivos adicionados;
- arquivos alterados;
- adaptações;
- conflitos;
- migration;
- lint;
- typecheck;
- build;
- testes;
- hashes dos cinco commits.

Não prossiga silenciosamente em caso de conflito.
