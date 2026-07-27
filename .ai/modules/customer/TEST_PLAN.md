# CUSTOMER — TEST PLAN

## 1. Unitários

- normalização de CPF;
- normalização de telefone;
- validação de matrícula;
- imutabilidade;
- transições de status;
- detecção de duplicidade;
- contato principal;
- endereço principal;
- permissões por cargo.

## 2. Integração

- criar cliente;
- criar matrícula;
- impedir matrícula duplicada;
- impedir alteração de matrícula;
- criar dependente;
- criar contato;
- definir principal;
- anexar documento;
- registrar histórico;
- aplicar RLS;
- sincronização idempotente.

## 3. E2E

### Cenário 1 — Cadastro completo

1. criar cliente;
2. vincular matrícula;
3. adicionar contato;
4. adicionar endereço;
5. adicionar dependente;
6. anexar documento;
7. consultar detalhe.

### Cenário 2 — Busca

- matrícula exata;
- CPF;
- telefone;
- nome.

### Cenário 3 — Duplicidade

Tentativa de criação com matrícula existente deve bloquear.

### Cenário 4 — Segurança

Atendente sem permissão não acessa timeline completa.

### Cenário 5 — Integração

Payload repetido não duplica registros.

## 4. Critério de aprovação

- matrícula imutável;
- sem duplicidade silenciosa;
- arquivos fora do Supabase;
- RLS validada;
- auditoria presente;
- testes críticos verdes.
