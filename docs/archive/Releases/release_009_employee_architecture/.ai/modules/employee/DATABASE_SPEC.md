# EMPLOYEE — DATABASE SPEC

## Tabelas

### employees
`id`, `internal_enrollment`, `full_name`, `cpf`, `corporate_email`, `phone`,
`status`, `hired_at`, `terminated_at`, `source_system`, timestamps.

### employee_auth_links
`employee_id`, `auth_user_id`, `access_status`, `mfa_required`,
`last_login_at`, timestamps.

### roles
`code`, `name`, `description`, `is_active`, `is_technical`.

### permissions
`code`, `description`.

### role_permissions
`role_id`, `permission_id`.

### departments
`code`, `name`, `is_active`.

### units
`code`, `name`, `is_active`.

### employee_assignments
`employee_id`, `role_id`, `department_id`, `unit_id`,
`supervisor_employee_id`, `started_at`, `ended_at`, `reason`,
`created_by_employee_id`.

### teams
`department_id`, `name`, `leader_employee_id`, `is_active`.

### employee_team_members
`team_id`, `employee_id`, `started_at`, `ended_at`.

### employee_sessions
`employee_id`, `auth_user_id`, `session_key_hash`, `device_name`,
`user_agent`, `ip_address`, `started_at`, `last_seen_at`, `expires_at`,
`revoked_at`, `revocation_reason`.

### employee_audit_events
`employee_id`, `actor_employee_id`, `event_type`, `payload`, `created_at`.

## Constraints

- matrícula única e imutável;
- e-mail corporativo único;
- uma atribuição principal ativa;
- supervisor diferente do próprio funcionário;
- ciclos hierárquicos proibidos;
- auth user vinculado a no máximo um funcionário;
- desligamento desativa acesso;
- cargo técnico não concede operação automaticamente.

## RLS

- funcionário lê o próprio perfil básico;
- líder lê seu escopo;
- gestão lê áreas autorizadas;
- SUPER ADMIN acessa tecnicamente;
- auditoria exige permissão específica;
- revogar sessão alheia exige permissão;
- nenhuma política individual por usuário.
