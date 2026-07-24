# MASTER EXECUTION PROMPT — AUDITORIA KLAWS CRM

Execute toda a suíte de auditoria sem solicitar confirmação entre as etapas.

## Ordem obrigatória

1. Auditoria de qualidade do código.
2. Auditoria de banco e migrations.
3. Auditoria de segurança.
4. Auditoria de pré-voo operacional.
5. Avaliação final consolidada.

## Escopo correto

Considere como código real principal:

```text
C:\KLAWS\crm
```

Não trate como código ativo os diretórios de pacotes de release, documentação histórica, `node_modules`, `.next`, `dist` ou `coverage`.

## Regras de autonomia

- iniciar a auditoria seguinte imediatamente após concluir a anterior;
- não pedir confirmação do usuário entre auditorias;
- não alterar código durante a fase de auditoria;
- não aplicar migrations;
- não mudar variáveis de ambiente;
- não iniciar Go Live;
- não apagar arquivos;
- não mascarar falhas;
- não inventar resultados;
- registrar todos os comandos e saídas;
- continuar após falhas não destrutivas;
- interromper somente diante dos bloqueadores definidos abaixo.

## Bloqueadores de interrupção obrigatória

Interrompa a sequência e gere `AUDIT_BLOCKER_REPORT.md` somente quando houver:

- indício de segredo real exposto no repositório;
- risco imediato de perda de dados;
- migration destrutiva ou incompatível sem backup;
- comando que exija alteração irreversível;
- necessidade de credencial que não pode ser validada sem interação humana;
- RLS claramente aberta para acesso público indevido;
- suspeita de comprometimento;
- impossibilidade de executar auditorias seguintes de forma segura.

Falhas comuns de lint, testes, build, Docker parado ou integração externa indisponível não exigem confirmação: registre e prossiga para a próxima auditoria.

## Classificação por achado

Use:

- `CONFIRMADO`
- `PARCIALMENTE CONFIRMADO`
- `NÃO CONFIRMADO`
- `BLOQUEADOR`
- `NÃO APLICÁVEL`

## Resultado esperado

Ao final, gerar em `C:\KLAWS\audit-results`:

- `00_MASTER_EXECUTION_LOG.txt`
- `01_CODE_QUALITY_AUDIT.txt`
- `02_DATABASE_AUDIT.txt`
- `03_SECURITY_AUDIT.txt`
- `04_OPERATIONAL_PREFLIGHT_AUDIT.txt`
- `05_FINAL_ASSESSMENT.txt`
- `FINAL_AUDIT_REPORT.md`

## Relatório final

O `FINAL_AUDIT_REPORT.md` deve conter:

1. resumo executivo;
2. evidências;
3. quantidade real de rotas do CRM;
4. quantidade real de migrations do CRM;
5. quantidade real de testes próprios;
6. resultado de testes;
7. resultado de lint;
8. resultado de typecheck;
9. resultado de build;
10. stubs reais encontrados;
11. análise de RLS/RBAC;
12. análise de segredos;
13. análise de Docker;
14. integrações confirmadas e não confirmadas;
15. bloqueadores;
16. riscos altos, médios e baixos;
17. correções recomendadas na ordem;
18. decisão:
   - `NO-GO`
   - `GO PARA CORREÇÃO`
   - `GO PARA HOMOLOGAÇÃO`
   - `GO PARA PRODUÇÃO`

Nunca use `GO PARA PRODUÇÃO` apenas porque testes unitários e build passaram. Integrações reais, backup, restauração, segurança e testes ponta a ponta precisam estar comprovados.
