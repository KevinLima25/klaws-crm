# DOCUMENTS — SECURITY & AUDIT SPEC

## Segurança

Permissões sugeridas:

- document.read
- document.upload
- document.download
- document.version.create
- document.link.manage
- document.tag.manage
- document.process
- document.review
- document.archive
- document.delete
- document.share
- document.audit.read

Regras:

- permissões somente por cargo;
- escopo conforme entidade vinculada;
- SUPER ADMIN técnico;
- links temporários;
- expiração obrigatória;
- revogação disponível;
- rate limit;
- validação de conteúdo;
- logs sem tokens ou URLs sensíveis.

## Auditoria

Registrar:

- ator;
- documento;
- versão;
- evento;
- origem;
- IP quando aplicável;
- user agent;
- resultado;
- erro;
- timestamp;
- metadados relevantes.

Downloads e visualizações de documentos sensíveis devem ser auditados.
