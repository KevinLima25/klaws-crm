# Prompt oficial unificado — Release 008.1

Implemente integralmente o módulo de Clientes usando em conjunto:

1. Release 008 — Customer Architecture;
2. Release 008.1A — Customer Database & Domain;
3. Release 008.1B — Customer Backend & Integration;
4. Release 008.1C — Customer Frontend, Tests & Execution.

OBJETIVO

Executar toda a vertical slice do módulo de Clientes em uma única sequência coordenada, sem criar arquitetura própria.

REGRAS INEGOCIÁVEIS

- preservar arquitetura Single Tenant;
- preservar matrícula como identificador operacional central e imutável;
- não criar exceções individuais de permissão;
- usar permissões exclusivamente por cargo;
- manter SUPER ADMIN como perfil técnico;
- manter arquivos pesados no Google Drive;
- manter Supabase para dados estruturados e metadados;
- não sobrescrever conflitos de integração silenciosamente;
- mascarar CPF em listagens;
- restringir timeline completa a líder ou superior;
- interromper e reportar lacunas arquiteturais em vez de assumir soluções.

ANTES DE IMPLEMENTAR

1. revisar a estrutura real do repositório;
2. confirmar aliases TypeScript;
3. confirmar versões de Next.js, Supabase, Zod e framework de testes;
4. localizar tabelas oficiais de funcionários, cargos, departamentos, auditoria e documentos;
5. ajustar apenas FKs, imports, aliases e integração técnica;
6. não alterar regras de domínio.

ETAPA 1 — BANCO E DOMÍNIO

- revisar `202607230002_customer_core.sql`;
- conectar FKs às tabelas oficiais;
- completar RLS com o modelo oficial de cargos;
- revisar enums, índices e constraints;
- validar `pg_trgm`;
- aplicar migration;
- testar matrícula única e imutável, CPF, contatos principais, endereços principais, duplicidade de dependentes, hash de documentos, mudança de status e RLS;
- completar regras de domínio;
- criar commit:

feat(customer): add customer database and domain

ETAPA 2 — BACKEND

- completar `SupabaseCustomerRepository`;
- implementar busca na prioridade:
  matrícula exata > CPF exato > telefone exato > e-mail exato > nome aproximado;
- implementar detalhe;
- casos de uso;
- autenticação;
- autorização por cargo;
- endpoints;
- paginação;
- logs;
- eventos;
- proteção contra enumeração;
- criar commit:

feat(customer): implement customer backend

ETAPA 3 — DOCUMENTOS E INTEGRAÇÕES

- implementar Google Drive;
- criar pasta por cliente/matrícula conforme convenção oficial;
- salvar somente metadados no Supabase;
- implementar hash e idempotência;
- implementar sincronização externa;
- registrar origem, id externo e payload hash;
- detectar conflitos e criar revisão humana;
- implementar importação em lote com relatório;
- criar commit:

feat(customer): add customer documents and integrations

ETAPA 4 — FRONTEND

- completar listagem, busca, filtros e paginação;
- implementar detalhe;
- destacar matrícula;
- mascarar CPF;
- implementar contatos, endereços, dependentes, documentos, status, observações e timeline;
- implementar loading, vazio, erro e acesso negado;
- respeitar design system;
- criar commit:

feat(customer): implement customer workspace

ETAPA 5 — TESTES E VALIDAÇÃO

- testes unitários, integração, E2E, RLS, idempotência, duplicidade, segurança, upload e sincronização;
- executar lint, typecheck e build;
- atualizar documentação e status;
- criar commit:

test(customer): validate customer vertical slice

CRITÉRIOS DE APROVAÇÃO

- matrícula não pode ser alterada;
- matrícula duplicada é bloqueada;
- busca por matrícula funciona;
- CPF aparece mascarado em listagens;
- dependentes são estruturados;
- binários não ficam no Supabase;
- upload usa Google Drive;
- sincronização repetida não duplica;
- conflitos não são sobrescritos silenciosamente;
- timeline completa exige líder ou superior;
- permissões são exclusivamente por cargo;
- testes críticos passam.

RESULTADO FINAL

Informe:

- arquivos adicionados;
- arquivos alterados;
- adaptações técnicas;
- conflitos;
- resultado da migration;
- lint;
- typecheck;
- build;
- testes;
- hashes dos cinco commits.

Não prossiga silenciosamente em caso de conflito.
