# DOCUMENTS — BACKEND SPEC

## Casos de uso

- CreateDocument
- UploadDocumentVersion
- GetDocument
- SearchDocuments
- DownloadDocumentVersion
- LinkDocument
- UnlinkDocument
- MoveDocument
- AddDocumentTag
- RemoveDocumentTag
- ArchiveDocument
- RestoreDocument
- SoftDeleteDocument
- StartDocumentProcessing
- CompleteDocumentProcessing
- FailDocumentProcessing
- ReviewDocumentProcessing
- CreateTemporaryShare
- RevokeDocumentShare
- GetDocumentTimeline

## Endpoints

```text
GET    /api/v1/documents
POST   /api/v1/documents
GET    /api/v1/documents/:id
POST   /api/v1/documents/:id/versions
GET    /api/v1/documents/:id/versions
GET    /api/v1/documents/:id/versions/:versionId/download
POST   /api/v1/documents/:id/links
DELETE /api/v1/documents/:id/links/:linkId
POST   /api/v1/documents/:id/tags
DELETE /api/v1/documents/:id/tags/:tagId
POST   /api/v1/documents/:id/move
POST   /api/v1/documents/:id/archive
POST   /api/v1/documents/:id/restore
DELETE /api/v1/documents/:id
POST   /api/v1/documents/:id/process
POST   /api/v1/documents/:id/process/:processingId/review
POST   /api/v1/documents/:id/shares
POST   /api/v1/documents/:id/shares/:shareId/revoke
GET    /api/v1/documents/:id/timeline
POST   /api/v1/internal/documents/processing/callback
```

## Erros de domínio

- DOCUMENT_NOT_FOUND
- DOCUMENT_VERSION_NOT_FOUND
- DOCUMENT_ALREADY_DELETED
- DOCUMENT_VERSION_CONFLICT
- DOCUMENT_DUPLICATE_DETECTED
- DRIVE_UPLOAD_FAILED
- DRIVE_FILE_NOT_FOUND
- INVALID_MIME_TYPE
- FILE_TOO_LARGE
- PROCESSING_ALREADY_RUNNING
- PROCESSING_NOT_FOUND
- REVIEW_REQUIRED
- SHARE_EXPIRED
- DOCUMENT_ACCESS_DENIED
