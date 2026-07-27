# Prompt oficial — Release 007.1

Implemente integralmente o Release Pack 007.1 na raiz do projeto KLAWS.

OBJETIVO

Implementar a primeira vertical slice completa do módulo de Comunicação usando como fonte de verdade:

1. documentos arquiteturais anteriores;
2. Release 007;
3. Release 007.1.

REGRAS GERAIS

- Não criar arquitetura própria.
- Não alterar regras de domínio.
- Não criar permissões individuais.
- Preservar Single Tenant.
- Preservar matrícula como identificador operacional central e imutável.
- Preservar Google Drive para arquivos pesados.
- Preservar Supabase para dados estruturados e metadados.
- Preservar SUPER ADMIN como perfil técnico.
- Interromper e reportar qualquer conflito ou lacuna arquitetural.
- Não substituir dependências existentes sem autorização.
- Adaptar somente imports, aliases e integração com estruturas já existentes.

REGRA CRÍTICA DA IA

A IA pode somente:

- solicitar CPF ou matrícula;
- validar formato;
- identificar o departamento;
- encaminhar para a fila;
- informar a posição.

A IA não pode executar ações operacionais.

Antes de toda resposta automática, consulte o estado atual da conversa.

Quando `mode=human` ou `mode=closed`, encerre o workflow sem enviar resposta de IA.

ORDEM OBRIGATÓRIA

ETAPA 1 — BANCO

- revisar a migration;
- conectar FKs às tabelas oficiais existentes;
- completar RLS usando o modelo oficial de cargos;
- implementar funções transacionais ausentes;
- aplicar migration;
- executar testes de constraints, idempotência e concorrência;
- criar commit:
  feat(communication): add communication database model

ETAPA 2 — BACKEND

- completar repository;
- implementar casos de uso;
- implementar autenticação e autorização;
- implementar endpoints;
- implementar eventos e logs;
- validar schemas;
- executar testes;
- criar commit:
  feat(communication): implement communication backend

ETAPA 3 — N8N

- completar os cinco workflows;
- configurar idempotência;
- configurar retry;
- configurar autenticação interna;
- integrar WAHA;
- integrar Google Drive para anexos;
- implementar bloqueio da IA após handoff;
- exportar JSON final;
- criar commit:
  feat(communication): add communication workflows

ETAPA 4 — FRONTEND

- completar layout;
- integrar filas;
- integrar lista de conversas;
- integrar timeline;
- integrar composer;
- implementar assumir, transferir e encerrar;
- implementar realtime;
- respeitar permissões por cargo;
- implementar estados de loading e erro;
- criar commit:
  feat(communication): implement communication workspace

ETAPA 5 — TESTES E VALIDAÇÃO

- unitários;
- integração;
- E2E;
- RLS;
- concorrência;
- idempotência;
- handoff;
- falha WAHA;
- atualizar documentação e status;
- criar commit:
  test(communication): validate communication vertical slice

CRITÉRIOS OBRIGATÓRIOS

- uma conversa não pode ter duas entradas ativas em fila;
- uma conversa não pode ter duas atribuições ativas;
- apenas um funcionário vence uma corrida de assignment;
- webhook duplicado não cria mensagem duplicada;
- transferência é atômica;
- encerramento é atômico;
- a IA nunca responde após handoff;
- timeline completa fica restrita a líder ou superior;
- todos os endpoints internos são autenticados;
- testes críticos devem passar.

RESULTADO FINAL

Informe:

- arquivos adicionados;
- arquivos alterados;
- adaptações realizadas;
- lacunas encontradas;
- resultado das migrations;
- resultado dos testes;
- hashes dos cinco commits.

Não prossiga silenciosamente quando houver conflito.
