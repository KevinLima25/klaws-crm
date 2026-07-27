# ARQUITETURA DE ARMAZENAMENTO (DRIVE)

**Documento ID:** DOC-0205
**Nome:** DRIVE_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura de armazenamento de arquivos do KLAWS CRM, implementada via Supabase Storage como substituto do Google Drive API.

---

## DECISÃO ARQUITETURAL

**Contexto:** A documentação original (`RC-002/GOOGLE_DRIVE.md`) especifica integração com Google Drive para Upload, Download, Permissões e Versionamento.

**Decisão:** Substituir Google Drive API por Supabase Storage, mantendo a interface `DrivePort` como abstração para permitir troca futura.

**Motivação:**
- Supabase Storage é parte da stack já aprovada (nenhuma dependência externa adicional)
- Credenciais OAuth2 do Google Drive estão disponíveis apenas no n8n (não no CRM)
- A interface `DrivePort` permite trocar o adapter sem alterar o código cliente
- Performance adequada (40ms avg)

**Status:** ✅ APROVADO

---

## ARQUITETURA

```mermaid
graph TB
    subgraph "Application"
        UC[UploadDocumentVersion<br/>use-case]
        DP[DrivePort<br/>interface]
    end

    subgraph "Infrastructure"
        SSD[SupabaseStorageDrive<br/>adapter]
        GDS[GoogleDriveCustomerDocumentStorage<br/>stub preservado]
    end

    subgraph "Storage"
        BUCKET[bucket: documents]
        CALENDAR[calendar_events/]
        DOCS[clientes/]
    end

    UC --> DP
    DP --> SSD
    SSD --> BUCKET
    BUCKET --> DOCS
    BUCKET --> CALENDAR
```

---

## INTERFACE DRIVEPORT

```typescript
export interface DrivePort {
  upload(input: {
    fileName: string;
    mimeType: string;
    bytes: Buffer;
    parentFolderId: string;
  }): Promise<{ fileId: string; sizeBytes: number }>;

  download(fileId: string): Promise<Buffer>;

  deleteFile(fileId: string): Promise<void>;
}
```

---

## ADAPTER: SupabaseStorageDrive

### Upload
- Gera path: `{parentFolderId}/{timestamp}_{fileName}`
- Chama `supabase.storage.from("documents").upload(path, bytes, { contentType })`
- Retorna `{ fileId: path, sizeBytes }`

### Download
- Chama `supabase.storage.from("documents").download(fileId)`
- Converte `ArrayBuffer` para `Buffer`
- Retorna `Buffer`

### Delete
- Chama `supabase.storage.from("documents").remove([fileId])`
- Retorna void

---

## BUCKET DOCUMENTS

| Propriedade | Valor |
|-------------|-------|
| ID | `documents` |
 | Público | Sim |
| File size limit | Ilimitado |
| MIME types permitidos | Todos |
| Criado em | 2026-07-24 |

---

## FLUXO DE UPLOAD

```mermaid
sequenceDiagram
    participant C as Cliente
    participant API as API Route
    participant UC as UseCase
    participant SSD as SupabaseStorageDrive
    participant S3 as Supabase Storage
    participant DB as Database

    C->>API: POST /api/v1/documents/{id}/versions
    Note over C: driveFileId já deve estar preenchido
    Note over C: (upload externo via n8n ou frontend)
    API->>DB: addVersion({ driveFileId, ... })
    DB-->>API: { versionId }
    API-->>C: 201 Created
```

### Download
```mermaid
sequenceDiagram
    participant C as Cliente
    participant API as GET .../download
    participant SSD as SupabaseStorageDrive
    participant S3 as Storage

    C->>API: GET /api/v1/documents/{id}/versions/{vid}/download
    API->>DB: getVersion(versionId)
    DB-->>API: { drive_file_id, file_name, mime_type }
    API->>SSD: download(drive_file_id)
    SSD->>S3: GET /storage/v1/object/documents/{path}
    S3-->>SSD: Buffer
    SSD-->>API: Buffer
    API-->>C: Response(file, Content-Type, Content-Disposition)
```

---

## ADAPTER PRESERVADO (Google Drive)

O stub original `GoogleDriveCustomerDocumentStorage` em `src/modules/customer/infrastructure/google-drive-storage.ts` foi preservado para referência futura. Quando credenciais OAuth2 do Google Drive estiverem disponíveis no CRM, este adapter deve ser implementado e substituído.

---

## TESTES REALIZADOS

| Operação | Resultado |
|----------|-----------|
| Upload | HTTP 200 ✅ |
| Download | HTTP 200, conteúdo idêntico ✅ |
| Delete | HTTP 200 ✅ |

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 8.2, 11)
- `src/modules/documents/infrastructure/supabase-storage-drive.ts`
- `src/modules/documents/infrastructure/drive-port.ts`
- INTEGRACOES_REPORT.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



