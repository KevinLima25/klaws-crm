# EMPLOYEE — TEST PLAN

## Unitários

- matrícula imutável;
- resolução de permissões;
- escopo;
- transição de status;
- ciclo hierárquico;
- funcionário inativo;
- sessão revogada;
- cargo técnico.

## Integração

- criar funcionário;
- matrícula única;
- vincular auth user;
- atribuição ativa única;
- mudança de cargo/departamento;
- histórico;
- RLS;
- revogação;
- desligamento;
- permissões efetivas.

## E2E

1. criar funcionário;
2. vincular autenticação;
3. atribuir cargo e departamento;
4. realizar login;
5. acessar fila autorizada;
6. assumir conversa;
7. desligar funcionário;
8. comprovar revogação e bloqueio.

## Critério de aprovação

- matrícula imutável;
- permissões somente por cargo;
- escopo aplicado;
- sessões revogáveis;
- desligamento bloqueia acesso;
- histórico preservado;
- testes críticos verdes.
