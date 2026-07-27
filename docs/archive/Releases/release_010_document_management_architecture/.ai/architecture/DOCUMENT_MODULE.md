# KLAWS CRM — DOCUMENT MANAGEMENT MODULE

```yaml
document:
  id: DOCUMENT_MODULE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  release: 010
  implementation_model: Vertical Slice
  last_updated: 2026-07-23
dependencies:
  - DATABASE.md
  - BACKEND_ARCHITECTURE.md
  - FRONTEND_ARCHITECTURE.md
  - COMMUNICATION_MODULE.md
  - CUSTOMER_MODULE.md
  - EMPLOYEE_MODULE.md
```

## 1. Objetivo

Definir a arquitetura funcional do módulo de Documentos do KLAWS CRM.

Responsabilidades:

- armazenar arquivos no Google Drive;
- manter metadados estruturados no Supabase;
- relacionar documentos a entidades do sistema;
- impedir sobrescrita silenciosa;
- manter versões;
- calcular hash SHA-256;
- registrar processamento, OCR e IA;
- permitir revisão humana;
- aplicar permissões por cargo;
- manter auditoria completa;
- suportar retenção, arquivamento e restauração.

## 2. Princípios

1. Arquivos binários não devem ser armazenados no Supabase.
2. Google Drive é o armazenamento oficial de arquivos pesados.
3. Supabase armazena apenas dados estruturados e metadados.
4. Documentos nunca são sobrescritos.
5. Nova versão gera novo arquivo e novo registro.
6. SHA-256 é obrigatório para integridade e deduplicação.
7. Documento original é imutável.
8. OCR e IA geram artefatos derivados.
9. Permissões são exclusivamente por cargo.
10. Acesso, download e processamento são auditáveis.
11. Exclusão é lógica.
12. Conflitos de integração não são resolvidos silenciosamente.

## 3. Escopo

Incluído:

- upload;
- download controlado;
- visualização;
- biblioteca;
- pastas;
- tags;
- versões;
- hash;
- vínculos;
- OCR;
- processamento;
- IA;
- revisão humana;
- compartilhamento controlado;
- arquivamento;
- restauração;
- retenção;
- auditoria;
- integrações.

Fora do escopo:

- editor completo de documentos;
- assinatura eletrônica própria;
- armazenamento S3;
- multi-tenant;
- antivírus proprietário;
- reconhecimento biométrico.

## 4. Tipos de documentos

- contratos;
- comprovantes PIX;
- boletos;
- PDFs;
- imagens;
- áudios;
- vídeos;
- planilhas;
- anexos de conversa;
- documentos pessoais;
- relatórios;
- arquivos temporários;
- artefatos de OCR;
- artefatos de IA.

## 5. Relacionamentos

Um documento pode ser vinculado a:

- cliente;
- funcionário;
- conversa;
- mensagem;
- atendimento;
- PIX;
- cancelamento;
- auditoria;
- workflow n8n;
- integração;
- processo futuro.

O vínculo deve ser explícito e auditável.

## 6. Modelo conceitual

```mermaid
erDiagram
    DOCUMENT ||--o{ DOCUMENT_VERSION : possui
    DOCUMENT ||--o{ DOCUMENT_LINK : vincula
    DOCUMENT ||--o{ DOCUMENT_TAG_LINK : recebe
    DOCUMENT_TAG ||--o{ DOCUMENT_TAG_LINK : classifica
    DOCUMENT ||--o{ DOCUMENT_PROCESSING : processa
    DOCUMENT ||--o{ DOCUMENT_AUDIT_EVENT : gera
    DOCUMENT_FOLDER ||--o{ DOCUMENT : organiza
    DOCUMENT_VERSION ||--o{ DOCUMENT_PROCESSING : origina
```

## 7. Estados

Estados mínimos:

- `pending_upload`
- `active`
- `processing`
- `pending_review`
- `rejected`
- `archived`
- `deleted`
- `failed`

## 8. Versionamento

Cada versão deve possuir:

- número sequencial;
- Drive file id;
- hash;
- mime type;
- tamanho;
- autor;
- origem;
- motivo;
- data;
- status.

Nunca atualizar o binário da versão anterior.

## 9. Integridade e deduplicação

- calcular SHA-256 antes ou imediatamente após upload;
- registrar hash por versão;
- detectar duplicidade por contexto;
- não eliminar automaticamente duplicatas legítimas;
- conflito deve gerar sinalização;
- reuso de arquivo exige vínculo explícito.

## 10. Estrutura lógica do Drive

```text
KLAWS/
├── Clientes/
├── Funcionarios/
├── Comunicacao/
├── PIX/
├── Cancelamentos/
├── Contratos/
├── OCR/
├── Temporarios/
└── Auditoria/
```

A estrutura física definitiva deve ser configurável.

## 11. OCR e IA

Processamentos permitidos:

- extração de texto;
- classificação;
- extração de campos;
- validação;
- resumo;
- detecção de tipo;
- conferência de comprovantes;
- geração de alerta.

Regras:

- original permanece intacto;
- saída é artefato derivado;
- modelo utilizado é registrado;
- custo e duração podem ser registrados;
- confiança baixa exige revisão humana;
- resultado de IA não substitui auditoria.

## 12. Segurança

- acesso por cargo;
- links temporários ou controlados;
- nenhuma URL pública permanente;
- logs sem segredos;
- validação de mime type;
- limite de tamanho;
- proteção contra path traversal;
- quarentena para arquivos suspeitos;
- revogação de compartilhamentos;
- mascaramento de dados sensíveis quando aplicável.

## 13. Auditoria

Eventos mínimos:

- upload iniciado;
- upload concluído;
- upload falhou;
- visualização;
- download;
- compartilhamento;
- revogação;
- nova versão;
- mudança de pasta;
- tag adicionada/removida;
- OCR iniciado/concluído/falhou;
- IA executada;
- revisão humana;
- arquivamento;
- restauração;
- exclusão lógica.

## 14. Critérios de aceitação

- binários ficam no Google Drive;
- Supabase guarda somente metadados;
- documentos não são sobrescritos;
- versionamento funciona;
- SHA-256 é registrado;
- vínculos são explícitos;
- OCR gera artefato separado;
- baixa confiança exige revisão;
- permissões vêm somente do cargo;
- acessos e downloads são auditados;
- exclusão é lógica;
- testes críticos passam.
