# RC-001 — Sincronização Final: Repository espelha banco ativo do n8n

> Data: 2026-07-31 · Escopo: somente os workflows `WFCRM001chat01` e `WFCRM001comp01`
> Objetivo: fazer o repositório refletir exatamente a **versão publicada ativa** presente no SQLite do n8n (`infrastructure/n8n/data/database.sqlite`).

## 1. Origem dos dados (autoridade)

- Banco ativo: `infrastructure/n8n/data/database.sqlite`.
- Export feito via **CLI do n8n** (`n8n export:workflow --id=<id> --output=... --pretty`) dentro do container, garantindo que a fonte seja a **versão publicada ativa** (resolvida pelo CLI a partir do `workflow_history`), e não a *working copy* stale (campo `workflow_entity.activeVersionId`, que apontava para experimentos antigos `0ea052fa`/`78a16e4f`).
- Export global de conferência: `n8n/data/export_check.json`.

## 2. Arquivos sincronizados (formato: objeto único, convenção do repo)

| Arquivo (repo) | id | name | versionId (ativo) | Nós | active |
|---|---|---|---|---|---|
| `n8n/workflows/communication/WFCRM001chat01.json` | `WFCRM001chat01` | CRM Chat (Simplified Webhook) | `9328f371-4d0d-4398-a2ef-20b55ade460b` | 22 | true |
| `n8n/workflows/communication/WFCRM001comp01_ai.json` | `WFCRM001comp01` | Agente_Comprovante | `c23a89f9-b23c-4d1d-9843-95c74622c458` | 10 | true |

VersionIds batem com a entrada mais recente de `workflow_history` de cada workflow.

## 3. Igualdade estrutural banco ativo × JSON do repo

Verificado com `final_sync_verify_v2.py` (compara export do banco ativo vs. conteúdo dos arquivos do repo):

| Workflow | Nós | Connections | Content diffs | Settings | active |
|---|---|---|---|---|---|
| WFCRM001chat01 | 22/22 | 21/21 | **0** | iguais | 1 |
| WFCRM001comp01 | 10/10 | 10/10 | **0** | iguais | 1 |

## 4. Hashes SHA256 (antes × depois)

| Arquivo | master (antes) | repo (após sync) |
|---|---|---|
| `WFCRM001chat01.json` | `2438FC0AA7A8852437F7C1DF49E540C9F850BD807444D6085131447364A3BD58` | `FF692CA7B613899D6008DD72ADFF2C221467715C4C256BFDBFE8D17FD87A4BED` |
| `WFCRM001comp01_ai.json` | `9362F4AB281701CB97FA5AE699AF96AF9B3FA41ED5D58F0F994E740C3A2FA565` | `1416219EE4C40C9F0758F5249EA577977EFCF880AA7D91C9AB927C085A3F2CC1` |

Diff vs master: 453 insertions / 234 deletions (chat01 ~+202, comp01 ~+485). Confirma que master ainda continha a versão antiga (`comp01` com `versionId: v2_ai_integration`) — **stale**.

## 5. Teste de importação limpa (container temporário)

- Container `n8n-import-test` (imagem `n8nio/n8n:2.28.0`, `--entrypoint sleep`, `N8N_RUNNERS_ENABLED=false`, `N8N_ENCRYPTION_KEY=temp-import-test-key-1234567890`, volume `/import`), banco novo vazio.
- `--separate` e `--activeState=fromJson` **falharam** (flag inexistente → rollback). Solução validada: **importação individual** `n8n import:workflow --input=/import/<file>.json`.
- Re-export pós-import preservou **100%**: names, builds, connections e webhook IDs (`wh_crm_1784660989708`/path `crm-chat`; `wh_comp_1784724194759`/path `comprovante`), **0 content diffs**. Novo `versionId` pós-import é esperado (n8n regenera no import).
- Container e artefatos temporários removidos ao final.

## 6. Testes rápidos (regressão não alterada)

| Suite | Resultado |
|---|---|
| e2e Playwright (`crm/tests/communication/e2e`) | 5/5 (45.9s) |
| vitest (`crm`) | 108/108 (2.67s) |
| `tsc --noEmit` | exit 0 |

- eslint: **5 errors / 54 warnings pré-existentes** em arquivos fora do escopo (`crm/src/app/api/conciliacao/teste/route.ts`, `crm/src/app/api/v1/customers/route.ts`, `crm/src/app/api/v1/readiness/route.ts`, `crm/src/app/api/webhook/crm-chat/route.ts`, `crm/src/app/crm/perfil/page.tsx`, `test_form_inside.js`). Nenhum arquivo fora do escopo foi tocado nesta PR.

## 7. Conteúdo da PR

A PR contém **apenas**:

1. `n8n/workflows/communication/WFCRM001chat01.json`
2. `n8n/workflows/communication/WFCRM001comp01_ai.json`
3. Este relatório (`RELATORIO_SYNC_FINAL_RC001.md`)

Artefatos de debug (scripts `check_*.py`, `final_sync_*.py`, `*_bak`, `export_*.json`), demais mudanças do working tree e submodulo `omni-antigravity-remote-chat` **não** fazem parte da PR.
