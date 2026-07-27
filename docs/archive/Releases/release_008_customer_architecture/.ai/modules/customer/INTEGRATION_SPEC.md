# CUSTOMER — INTEGRATION SPEC

## 1. Objetivo

Padronizar importações e sincronizações de clientes com sistemas externos.

## 2. Estratégia

Toda sincronização deve:

1. identificar origem;
2. validar matrícula;
3. normalizar CPF;
4. detectar duplicidade;
5. comparar campos;
6. registrar alterações;
7. preservar dados históricos;
8. gerar resultado auditável.

## 3. Regras de precedência

Definir por campo:

- sistema mestre;
- possibilidade de edição local;
- comportamento em conflito;
- necessidade de revisão humana.

## 4. Conflitos

Nunca sobrescrever silenciosamente:

- matrícula divergente;
- CPF divergente;
- nome incompatível;
- dependente duplicado;
- status conflitante;
- documento inconsistente.

## 5. Importação em lote

Obrigatório:

- arquivo de origem;
- hash;
- usuário;
- data;
- total processado;
- sucessos;
- falhas;
- conflitos;
- relatório final.

## 6. Idempotência

Usar combinação de:

- sistema de origem;
- identificador externo;
- matrícula;
- payload hash;
- chave de operação.

## 7. Segurança

- credenciais protegidas;
- arquivos temporários removidos;
- logs sem dados excessivos;
- validação de schema;
- limite de lote;
- timeout;
- retry controlado.
