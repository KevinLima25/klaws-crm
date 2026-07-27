# DOCUMENTS — GOOGLE DRIVE SPEC

## 1. Objetivo

Padronizar armazenamento no Google Drive.

## 2. Regras

- Google Drive armazena o binário;
- Supabase armazena metadados;
- nenhuma URL pública permanente;
- Drive file id é obrigatório;
- upload deve ser idempotente quando possível;
- nomes físicos não devem ser usados como única chave;
- folder ids devem ser configuráveis;
- binários nunca são sobrescritos.

## 3. Estrutura

```text
KLAWS/
├── Clientes/{matricula-ou-id}/
├── Funcionarios/{matricula-ou-id}/
├── Comunicacao/{conversation-id}/
├── PIX/{ano}/{mes}/
├── Cancelamentos/{ano}/{mes}/
├── Contratos/{ano}/
├── OCR/{document-id}/
├── Temporarios/{data}/
└── Auditoria/{ano}/{mes}/
```

## 4. Upload

1. validar permissão;
2. validar mime type e tamanho;
3. calcular hash;
4. detectar duplicidade;
5. localizar/criar pasta;
6. enviar ao Drive;
7. gravar versão no Supabase;
8. vincular entidade;
9. registrar auditoria;
10. acionar processamento quando aplicável.

## 5. Falhas

Se o upload ao Drive concluir, mas o banco falhar:

- registrar compensação;
- tentar remover ou marcar arquivo órfão;
- emitir alerta;
- não ocultar inconsistência.

Se o banco concluir, mas o Drive falhar:

- transação deve ser revertida ou permanecer em `pending_upload`;
- registrar erro;
- permitir retry controlado.
