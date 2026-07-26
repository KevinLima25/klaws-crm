# EMPLOYEE — SESSION SECURITY SPEC

## Eventos

- session.started
- session.refreshed
- session.expired
- session.revoked
- session.revoked_all
- suspicious_login.detected
- mfa.required
- mfa.completed
- mfa.failed

## Revogação automática

- desligamento;
- acesso desativado;
- conta comprometida;
- solicitação administrativa;
- alteração crítica;
- expiração.

## Rate limit

Aplicar em login, recuperação, MFA, vinculação, revogação em massa e auditoria.
