# ADR-007: Supabase Storage como Armazenamento de Documentos

**Documento ID:** DOC-0057
**Nome:** ADR_STORAGE
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-007 |
| **Título** | Supabase Storage como Armazenamento de Documentos |
| **Status** | APPROVED |
| **Data** | 2026-07-24 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

A documentação original (`RC-002/GOOGLE_DRIVE.md`) especifica integração com Google Drive para Upload, Download, Permissões e Versionamento. A interface `DrivePort` foi definida em `src/modules/documents/infrastructure/drive-port.ts` com implementação inicial `NOT_IMPLEMENTED`.

## PROBLEMA

Implementar o `DrivePort` sem credenciais OAuth2 do Google Drive no CRM (as credenciais estão apenas no n8n).

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Supabase Storage | Já na stack, zero novas dependências | Não é Google Drive |
| Google Drive via n8n proxy | Reusa credenciais n8n | Duas chamadas, latência |
| Local filesystem (Docker volume) | Simples | Sem replicação, sem backup |
| Google Drive API via googleapis | Nativo, funcional completo | Requer OAuth2 credentials não disponíveis |

## DECISÃO

**Adotar Supabase Storage como implementação do DrivePort, mantendo a interface para troca futura.**

## JUSTIFICATIVA

- Supabase Storage já está na stack aprovada
- Mesmo provedor do banco de dados (consistência)
- Upload/download/delete funcionais
- Bucket público com URLs acessíveis
- Pode ser substituído por Google Drive API quando houver credenciais

## CONSEQUÊNCIAS

- Divergência documental: `GOOGLE_DRIVE.md` especifica Google Drive, implementação usa Supabase Storage
- Registro da divergência: adicionado ao ARCHITECTURE_BASELINE.md
- Bucket `documents` criado no Supabase Storage

---

## REFERÊNCIAS

- `src/modules/documents/infrastructure/supabase-storage-drive.ts`
- `src/modules/documents/infrastructure/drive-port.ts`
- INTEGRACOES_REPORT.md
- ARCHITECTURE_BASELINE.md (Seção 8.2)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
