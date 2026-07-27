# REGRAS TÉCNICAS — SEGURANÇA

**Documento ID:** DOC-0048
**Nome:** SECURITY_TECHNICAL_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões técnicos de segurança para o KLAWS CRM.

---

## AUTENTICAÇÃO

### Fluxo
1. Login: email + password → Supabase Auth → JWT
2. Sessão: cookies httpOnly (access_token + refresh_token)
3. Verificação: `createClient()` SSR → lê cookies → valida sessão
4. Middleware: Next.js middleware (proxy.ts) → redirect não autenticados

### Regras
| # | Regra |
|---|-------|
| AUTH-001 | Todo endpoint (exceto login) requer autenticação |
| AUTH-002 | Senhas devem ter no mínimo 6 caracteres |
| AUTH-003 | Sessão expira em 1 hora (configurável) |
| AUTH-004 | Refresh token deve ser usado para renovar sessão |

---

## AUTORIZAÇÃO

### 3 Camadas
```
1. RLS (banco) → Filtra linhas por role/cargo
2. Application Auth (código) → Verifica permissões específicas
3. API Middleware → Redireciona não autenticados
```

### Regras
| # | Regra |
|---|-------|
| AUTH-005 | Toda tabela deve ter RLS habilitado |
| AUTH-006 | Policies devem usar `auth.role()` ou `communication_has_cargo()` |
| AUTH-007 | Application auth deve verificar permissão antes de operações |

---

## SEGURANÇA DE CHAVES

| Chave | Uso | Exposição |
|-------|-----|-----------|
| Anon Key | Client-side (browser) | Pública (prefixo sb_publishable) |
| Service Role Key | Server-side apenas | Secreta (prefixo sb_secret) |
| n8n API Key | n8n → CRM | .env.local (gitignored) |

### Regras
| # | Regra |
|---|-------|
| SEC-001 | Service role key nunca exposta ao client |
| SEC-002 | .env.local no .gitignore |
| SEC-003 | Rotacionar chaves antes de produção |

---

## HEADERS DE SEGURANÇA

Configurados no middleware (proxy.ts):
```typescript
Content-Security-Policy
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy
```

---

## SEGURANÇA DE REDE

| Item | Status Atual | Produção Necessário |
|------|-------------|-------------------|
| SSL/HTTPS | ❌ | ✅ Obrigatório |
| Reverse proxy | ❌ | ✅ Obrigatório |
| Firewall | ⚠️ Docker | ✅ Configurar |
| VPN | ❌ | ⚠️ Recomendado |

---

## BOAS PRÁTICAS

| # | Prática |
|---|---------|
| CSP-001 | Validar entrada do usuário (Zod schemas) |
| CSP-002 | Não confiar em dados do client sem validação |
| CSP-003 | Usar Prepared Statements (via Supabase client) |
| CSP-004 | Nunca concatenar SQL manualmente |
| CSP-005 | Rate limiting em endpoints públicos (produção) |

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md — Documentação de segurança
- proxy.ts — Implementação do middleware
- ARCHITECTURE_BASELINE.md (Seção 9, 10)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
