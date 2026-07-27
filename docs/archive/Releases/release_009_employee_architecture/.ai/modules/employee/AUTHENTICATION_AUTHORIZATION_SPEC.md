# EMPLOYEE — AUTHENTICATION & AUTHORIZATION SPEC

## Autenticação

Fluxo:

1. autenticar no Supabase Auth;
2. resolver vínculo com funcionário;
3. validar funcionário ativo;
4. validar acesso ativo;
5. carregar atribuição;
6. resolver cargo e escopo;
7. registrar sessão;
8. criar contexto da aplicação.

Negar acesso quando:

- usuário sem vínculo;
- funcionário inativo;
- acesso desativado;
- atribuição ausente;
- sessão revogada;
- MFA obrigatório não concluído.

## Autorização

Fonte de verdade:

- roles;
- permissions;
- role_permissions;
- employee_assignments.

Toda operação sensível deve validar no backend:

- funcionário ativo;
- atribuição ativa;
- cargo ativo;
- permissão;
- escopo;
- recurso.

SUPER ADMIN não recebe permissão operacional implícita.
