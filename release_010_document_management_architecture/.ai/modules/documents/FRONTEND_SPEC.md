# DOCUMENTS — FRONTEND SPEC

## Rotas

```text
/documents
/documents/upload
/documents/[documentId]
/documents/[documentId]/versions
/documents/[documentId]/processing
/documents/[documentId]/timeline
```

## Tela de biblioteca

- busca;
- filtros;
- tipo;
- status;
- pasta;
- tag;
- origem;
- período;
- paginação;
- ações autorizadas.

## Tela de detalhe

- resumo;
- versão atual;
- vínculos;
- tags;
- versões;
- processamento;
- revisão;
- compartilhamentos;
- timeline.

## Componentes

- DocumentLibrary
- DocumentSearchBar
- DocumentFilters
- DocumentTable
- DocumentStatusBadge
- DocumentUploadDialog
- DocumentDropzone
- DocumentPreview
- DocumentMetadataPanel
- DocumentVersionList
- DocumentLinkPanel
- DocumentTagPanel
- DocumentProcessingPanel
- DocumentReviewPanel
- DocumentSharePanel
- DocumentTimeline

## Regras visuais

- original e derivados claramente separados;
- versão atual em destaque;
- baixa confiança visível;
- download exige ação explícita;
- links expirados claramente indicados;
- ações destrutivas exigem confirmação;
- exclusão lógica;
- CPF e outros dados sensíveis mascarados quando aplicável.
