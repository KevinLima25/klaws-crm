# EMPLOYEE — BACKEND SPEC

## Casos de uso

- CreateEmployee
- GetEmployee
- SearchEmployees
- UpdateEmployeeProfile
- LinkAuthUser
- ActivateEmployeeAccess
- DisableEmployeeAccess
- CreateEmployeeAssignment
- EndEmployeeAssignment
- ChangeEmployeeRole
- ChangeEmployeeDepartment
- ChangeEmployeeSupervisor
- AddEmployeeToTeam
- RemoveEmployeeFromTeam
- GetEffectivePermissions
- ListEmployeeSessions
- RevokeEmployeeSession
- RequireMfa
- GetEmployeeAuditTimeline

## Endpoints

```text
GET    /api/v1/employees
POST   /api/v1/employees
GET    /api/v1/employees/:id
PATCH  /api/v1/employees/:id
POST   /api/v1/employees/:id/auth-link
POST   /api/v1/employees/:id/access/activate
POST   /api/v1/employees/:id/access/disable
POST   /api/v1/employees/:id/assignments
POST   /api/v1/employees/:id/assignments/:assignmentId/end
GET    /api/v1/employees/:id/permissions
GET    /api/v1/employees/:id/sessions
POST   /api/v1/employees/:id/sessions/:sessionId/revoke
GET    /api/v1/employees/:id/audit
GET    /api/v1/roles
GET    /api/v1/permissions
GET    /api/v1/departments
GET    /api/v1/units
```

## Erros de domínio

- EMPLOYEE_NOT_FOUND
- EMPLOYEE_INACTIVE
- INTERNAL_ENROLLMENT_ALREADY_EXISTS
- INTERNAL_ENROLLMENT_IMMUTABLE
- AUTH_USER_ALREADY_LINKED
- EMPLOYEE_HAS_NO_ACTIVE_ASSIGNMENT
- ROLE_NOT_ALLOWED
- DEPARTMENT_NOT_ALLOWED
- SUPERVISOR_CYCLE_DETECTED
- SESSION_NOT_FOUND
- SESSION_ALREADY_REVOKED
- EMPLOYEE_ACCESS_DENIED
