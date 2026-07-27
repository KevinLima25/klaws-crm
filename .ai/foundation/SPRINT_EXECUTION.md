# CHECKLIST PADRÃO

## Preparação
- Verificar diretório atual (`C:\KLAWS`) e raiz Git (`C:\KLAWS`).
- Verificar remoto (`KevinLima25/klaws-crm.git`) e branch (`master`).
- Validar existência dos documentos obrigatórios:
  - `.ai/roadmap/PROJECT_STATE.md`
  - `.ai/foundation/01_ENGINEERING_STANDARDS.md`
  - `.ai/architecture/ARCHITECTURE.md`
  - `.ai/roadmap/ROADMAP_AUTONOMO.md`
  - `.ai/foundation/QUALITY_GATE.md`
  - `.ai/foundation/SPRINT_EXECUTION.md`
  - `.ai/foundation/PENDENCIAS_EXECUCAO_AUTONOMA.md`
  - `.ai/obsolete/UX_3.1.md`
  - `.ai/obsolete/UX_3.2.md`
  - `.ai/obsolete/ORDEM_DE_EXECUCAO.md`
- Identificar páginas e componentes afetados.
- Confirmar compatibilidade com 01_ENGINEERING_STANDARDS e ARCHITECTURE.

## Implementação
- Alterações pequenas e incrementais.
- Reutilizar componentes.
- Evitar dependências novas.
- Não alterar regras de negócio.

## Validação
Executar, quando disponíveis:
- TypeScript;
- lint;
- testes;
- build;
- inspeção de responsividade;
- verificação de overflow;
- rotas principais.

Não declarar build aprovado se não foi executado.

## Documentação
Atualizar, conforme aplicável:
- `.ai/roadmap/PROJECT_STATE.md`
- `.ai/roadmap/TODO_NEXT.md`
- `.ai/roadmap/STATUS.md`
- `README.md`

## Commit
- Revisar diff.
- Fazer secret scan.
- Criar commit exclusivo.
- Registrar hash e mensagem.

## Progressão
- Problema não crítico: registrar e continuar.
- Bloqueio crítico: parar e consolidar pendências.
