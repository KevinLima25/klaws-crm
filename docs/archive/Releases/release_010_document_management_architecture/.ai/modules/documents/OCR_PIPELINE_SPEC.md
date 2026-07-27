# DOCUMENTS — OCR PIPELINE SPEC

## 1. Objetivo

Processar imagens e PDFs sem alterar o documento original.

## 2. Pipeline

```text
Upload
→ Validação
→ Hash
→ Persistência no Drive
→ Classificação
→ OCR
→ Extração de campos
→ Validação
→ Confiança
→ Revisão humana quando necessária
→ Resultado final
```

## 3. Estados

- queued
- running
- completed
- failed
- pending_review
- approved
- rejected

## 4. Saída

Registrar:

- texto extraído;
- campos estruturados;
- confiança;
- modelo;
- provedor;
- duração;
- custo;
- erros;
- artefato derivado;
- revisor;
- decisão.

## 5. Revisão humana

Obrigatória quando:

- confiança abaixo do limite;
- documento simplificado;
- dados críticos ausentes;
- conflito de CNPJ ou favorecido;
- valor/horário ambíguos;
- duplicidade possível;
- modelo sinaliza incerteza.

## 6. Idempotência

O mesmo documento e mesma configuração não devem gerar processamento duplicado sem solicitação explícita.
