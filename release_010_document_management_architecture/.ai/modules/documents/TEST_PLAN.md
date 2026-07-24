# DOCUMENTS — TEST PLAN

## Unitários

- cálculo de SHA-256;
- transição de status;
- versão sequencial;
- validação de mime type;
- limite de tamanho;
- expiração de share;
- decisão de revisão humana;
- deduplicação.

## Integração

- upload Drive + Supabase;
- falha compensatória;
- nova versão;
- vínculo;
- tags;
- arquivamento;
- restauração;
- exclusão lógica;
- processamento;
- callback;
- RLS;
- auditoria.

## E2E

1. upload;
2. vínculo com cliente;
3. visualização;
4. download;
5. nova versão;
6. OCR;
7. revisão humana;
8. arquivamento;
9. restauração;
10. acesso negado sem permissão.

## Critério de aprovação

- binário fora do Supabase;
- hash registrado;
- versionamento preservado;
- original imutável;
- OCR separado;
- revisão humana funcional;
- permissões por cargo;
- auditoria completa;
- testes críticos verdes.
