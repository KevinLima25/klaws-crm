# KLAWS CRM — EMPLOYEE MODULE

```yaml
document:
  id: EMPLOYEE_MODULE
  version: 1.0.0
  status: APPROVED
  release: 009
  implementation_model: Vertical Slice
  last_updated: 2026-07-23
dependencies:
  - DATABASE.md
  - BACKEND_ARCHITECTURE.md
  - FRONTEND_ARCHITECTURE.md
  - COMMUNICATION_MODULE.md
  - CUSTOMER_MODULE.md
```

## 1. Objetivo

Definir a arquitetura funcional do módulo de Funcionários do KLAWS CRM.

Responsabilidades:

- cadastro de colaboradores;
- matrícula interna;
- vínculo com Supabase Auth;
- cargo;
- departamento;
- unidade;
- supervisor;
- equipe;
- status funcional;
- permissões exclusivamente por cargo;
- escopo organizacional;
- sessões;
- dispositivos;
- MFA preparado;
- auditoria;
- integração com Comunicação e Clientes.

## 2. Princípios

1. Funcionário e usuário autenticado são entidades distintas.
2. Permissões são concedidas por cargo, nunca diretamente por usuário.
3. SUPER ADMIN é perfil técnico e não substitui cargo operacional.
4. Matrícula interna é única, imutável e não reutilizável.
5. Mudanças organizacionais preservam histórico.
6. Funcionário inativo não pode operar.
7. Permissão efetiva depende de cargo, escopo e estado ativo.
8. Elevação de acesso é auditada.
9. Sessões podem ser revogadas administrativamente.
10. Dados sensíveis seguem menor privilégio.

## 3. Escopo

Incluído:

- cadastro;
- autenticação vinculada;
- contatos;
- cargo;
- departamento;
- unidade;
- supervisor;
- equipes;
- status;
- RBAC;
- sessões;
- MFA preparado;
- auditoria;
- integração com filas e atendimentos.

Fora do escopo:

- folha de pagamento;
- ponto;
- benefícios;
- recrutamento;
- medicina ocupacional;
- desempenho;
- multi-tenant.

## 4. Modelo conceitual

```mermaid
erDiagram
    AUTH_USER ||--o| EMPLOYEE : representa
    EMPLOYEE ||--o{ EMPLOYEE_ASSIGNMENT : possui
    ROLE ||--o{ EMPLOYEE_ASSIGNMENT : define
    DEPARTMENT ||--o{ EMPLOYEE_ASSIGNMENT : organiza
    UNIT ||--o{ EMPLOYEE_ASSIGNMENT : localiza
    EMPLOYEE ||--o{ EMPLOYEE_TEAM_MEMBER : participa
    TEAM ||--o{ EMPLOYEE_TEAM_MEMBER : possui
    EMPLOYEE ||--o{ EMPLOYEE_SESSION : inicia
    EMPLOYEE ||--o{ EMPLOYEE_AUDIT_EVENT : gera
    EMPLOYEE ||--o{ CONVERSATION_ASSIGNMENT : atende
```

## 5. Funcionário e autenticação

O funcionário representa a pessoa na organização.

O usuário autenticado representa a identidade de acesso.

Um funcionário pode existir sem login ativo. Um usuário autenticado nunca opera sem vínculo válido com funcionário ativo.

## 6. Matrícula interna

- obrigatória para funcionário ativo;
- única;
- imutável;
- não reutilizável;
- distinta da matrícula de cliente;
- correções apenas em procedimento técnico auditado.

## 7. Atribuição funcional

Combina:

- funcionário;
- cargo;
- departamento;
- unidade;
- supervisor;
- início;
- fim;
- motivo;
- ator.

Somente uma atribuição principal pode estar ativa.

## 8. RBAC

```text
Permissão efetiva =
permissões do cargo
∩ escopo organizacional permitido
∩ estado ativo do funcionário
∩ estado válido da sessão
```

Proibido:

- permissões diretas por usuário;
- exceções por e-mail;
- bypass no frontend;
- cargos artificiais para uma única pessoa;
- SUPER ADMIN com permissão operacional implícita.

## 9. Integração com Comunicação

Um funcionário só pode assumir, responder, transferir ou encerrar conversa quando:

- está ativo;
- possui autenticação ativa;
- possui atribuição funcional ativa;
- cargo contém a permissão;
- departamento e escopo autorizam;
- limite simultâneo não foi excedido;
- conversa está em estado compatível.

## 10. Sessões e MFA

Sessões registram funcionário, auth user, dispositivo, user agent, IP, início, último uso, expiração e revogação.

A arquitetura deve estar preparada para:

- TOTP;
- códigos de recuperação;
- MFA obrigatório por cargo;
- MFA obrigatório para SUPER ADMIN;
- revogação de dispositivos;
- auditoria.

## 11. Auditoria

Eventos mínimos:

- funcionário criado/alterado;
- matrícula vinculada;
- cargo, departamento, unidade ou supervisor alterados;
- usuário vinculado;
- acesso ativado/desativado;
- login;
- sessão revogada;
- MFA alterado;
- permissão negada;
- dado sensível visualizado;
- exportação realizada.

## 12. Critérios de aceitação

- usuário autenticado depende de funcionário ativo;
- permissões vêm somente do cargo;
- matrícula interna é imutável;
- histórico organizacional é preservado;
- desligamento revoga acesso;
- sessões podem ser revogadas;
- Comunicação respeita cargo e escopo;
- SUPER ADMIN permanece técnico;
- eventos críticos são auditados;
- testes de segurança passam.
