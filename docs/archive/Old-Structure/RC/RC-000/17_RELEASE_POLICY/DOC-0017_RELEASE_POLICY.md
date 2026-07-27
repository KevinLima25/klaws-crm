# POLÍTICA DE RELEASE
**Documento:** DOC-0017
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Definir a política de Release Candidate (RC) do KLAWS CRM, incluindo fases, critérios de aprovação, processo de decisão GO/NO-GO, rollback e versionamento.

## 2. FASES DO RELEASE CANDIDATE

O KLAWS CRM utiliza 6 fases sequenciais para cada release:

### 2.1 RC-000 — Governança (Framework)
**Finalidade:** Estabelecer as regras, documentos e estrutura de governança do projeto.
**Critérios de Aprovação:**
- Governance Charter aprovado (aprovador nomeado)
- Estrutura de diretórios RC criada e documentada
- Documentos de governança (DOC-0001 a DOC-0010) aprovados
- Arquitetura baseline documentada
- Políticas de versão, mudança e responsabilidades definidas
**Status Atual:** ✅ APROVADO

### 2.2 RC-001 — UAT (Testes de Aceitação do Usuário)
**Finalidade:** Validar funcionalidades com usuários reais ou simulados via testes automatizados.
**Critérios de Aprovação:**
- 100% dos casos de UAT executados
- Mínimo 90% de aprovação nos testes
- Nenhum BLOCKER ou CRITICAL aberto
- Evidências de todos os testes registradas
- Relatório final (RC001_RELATORIO_FINAL.md) emitido
**Status Atual:** ✅ APROVADO (5/5 casos, 96.4% testes)

### 2.3 RC-002 — Integrações
**Finalidade:** Validar todas as integrações com sistemas externos.
**Critérios de Aprovação:**
- Todas as integrações documentadas implementadas e testadas
- Nenhum bloqueador CRITICAL de integração
- Testes de ponta a ponta para cada integração
- Relatório de integrações (RC002_RELATORIO_FINAL.md) emitido
**Status Atual:** ✅ APROVADO (6 integrações, 2 stubs convertidos)

### 2.4 RC-003 — Piloto
**Finalidade:** Executar piloto com usuários selecionados em ambiente controlado.
**Critérios de Aprovação:**
- Piloto executado com usuários reais conforme PLANO DE EXECUÇÃO
- Nenhum incidente CRITICAL durante o piloto
- Aprovação dos responsáveis (PILOT_ACCEPTANCE.md)
- KPIs mensuráveis registrados
- Plano de monitoramento, rollback e incident response documentados
**Status Atual:** ❌ BLOQUEADO (não executado)

### 2.5 RC-004 — Go Live
**Finalidade:** Preparar e autorizar a ida para produção.
**Critérios de Aprovação:**
- Checklist de produção completa aprovada
- Ambiente de produção configurado (SSL, domínio)
- Backup e restore validados
- Rollback documentado e testado
- Secrets rotacionados
- Monitoramento e alertas configurados
- Decisão GO formal do Gerente de Go Live
**Status Atual:** ❌ NÃO INICIADO (depende de RC-003)

### 2.6 RC-005 — Operação
**Finalidade:** Acompanhar a operação pós-deploy e garantir estabilidade.
**Critérios de Aprovação:**
- 30 dias de operação sem incidentes CRITICAL
- KPIs de operação dentro da meta
- Changelog atualizado
- Documentação de operação completa
**Status Atual:** ❌ NÃO INICIADO (depende de RC-004)

## 3. PROCESSO DE DECISÃO GO/NO-GO

### 3.1 Responsabilidade
O Gerente Oficial de Go Live (GO/NO-GO Authority) é o único responsável pela decisão final.

### 3.2 Critérios de Decisão

**GO LIVE APROVADO** quando TODOS os seguintes critérios forem atendidos:
- Todos os critérios obrigatórios do RC vigente atendidos
- Zero BLOCKER
- Zero CRITICAL
- Todas as evidências obrigatórias presentes
- Decisão formal documentada em GO_NOGO_FINAL.md

**GO LIVE REPROVADO** quando existir pelo menos UM:
- BLOCKER
- CRITICAL
- Ausência de evidências obrigatórias

### 3.3 Fluxo de Decisão

1. Execução da checklist do RC vigente
2. Coleta de evidências
3. Análise pelo Gerente de Go Live
4. Documentação da decisão em GO_NOGO_FINAL.md
5. Se REPROVADO: emissão de certificação de bloqueio com pendências
6. Se APROVADO: autorização formal para próxima fase

### 3.4 Última Decisão (2026-07-24)

| Critério | Resultado |
|----------|-----------|
| Versão analisada | KLAWS CRM v1.0 — RC-003 |
| Critérios atendidos | 12 de 28 (42.9%) |
| BLOCKER | 0 |
| CRITICAL | 2 |
| HIGH | 3 |
| Decisão | ❌ GO LIVE REPROVADO |

## 4. REQUISITOS DE ROLLBACK

### 4.1 Plano de Rollback
Um plano de rollback formal deve existir antes de qualquer Go Live. O documento deve incluir:
- Procedimento passo a passo para reverter o deploy
- Scripts de rollback de migrações de banco
- Procedimento de restauração de backup
- Contato de emergência e responsáveis
- Tempo estimado para rollback completo

### 4.2 Status Atual
- ROLLBACK_PLAN.md: ❌ Placeholder de 1 linha
- Rollback testado: ❌ Nunca executado
- Scripts de restore: ⚠️ Existem mas não testados em produção

### 4.3 Requisitos Mínimos para Go Live
- ROLLBACK_PLAN.md detalhado (mínimo 50 linhas)
- Script de rollback para cada migration
- Procedimento de restore testado em cenário real
- Responsável designado para executar rollback

## 5. VERSIONAMENTO

### 5.1 Formato

```
MAJOR.MINOR.REVISION
```

### 5.2 Regras (Semantic Versioning)

| Componente | Quando incrementar |
|------------|-------------------|
| MAJOR (X) | Mudanças incompatíveis na API ou arquitetura |
| MINOR (Y) | Adição de funcionalidades compatível com versões anteriores |
| REVISION (Z) | Correções de bugs, segurança, documentação |

### 5.3 Pré-release

Para versões candidatas, usar o sufixo:

```
MAJOR.MINOR.REVISION-RC-N
```

Exemplo: `1.0.0-RC-003`

### 5.4 Versão Atual

```
KLAWS CRM v1.0 — RC-003
```

A versão de código no `package.json` é `0.1.0` (versão de desenvolvimento). A versão comercial é `v1.0`.

## 6. GESTÃO DE MUDANÇAS

### 6.1 Tipos de Mudança
| Tipo | Processo |
|------|----------|
| CRITICAL | Requer nova rodada de RC-003 |
| HIGH | Pode ser aprovado em RC-004 com mitigação |
| MEDIUM | Pode ser tratado em RC-005 |
| LOW | Pode ser postergado para próximo release |

### 6.2 Revalidação
A certificação de bloqueio tem validade de 30 dias. Após este período, nova análise completa deve ser realizada.
