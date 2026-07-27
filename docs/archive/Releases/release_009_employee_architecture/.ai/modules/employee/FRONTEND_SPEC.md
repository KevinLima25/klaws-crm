# EMPLOYEE — FRONTEND SPEC

## Rotas

```text
/employees
/employees/new
/employees/[employeeId]
/employees/[employeeId]/edit
/employees/[employeeId]/sessions
/roles
/departments
/teams
```

## Tela de detalhe

- resumo;
- dados pessoais;
- autenticação;
- atribuição atual;
- histórico;
- equipes;
- permissões efetivas;
- sessões;
- auditoria.

## Componentes

- EmployeeSearchBar
- EmployeeTable
- EmployeeStatusBadge
- EmployeeHeader
- EmployeeProfileForm
- CurrentAssignmentCard
- AssignmentHistory
- RoleSelector
- DepartmentSelector
- UnitSelector
- SupervisorSelector
- TeamMemberships
- EffectivePermissionsPanel
- EmployeeSessionsPanel
- EmployeeAuditTimeline
- AccessStatusCard
- MfaStatusCard

## Regras visuais

- CPF mascarado;
- matrícula em destaque;
- acesso desativado claramente indicado;
- mudanças funcionais exigem confirmação;
- permissões efetivas somente leitura;
- timeline completa restrita;
- SUPER ADMIN identificado como técnico.
