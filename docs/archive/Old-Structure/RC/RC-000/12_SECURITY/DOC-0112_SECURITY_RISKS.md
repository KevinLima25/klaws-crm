# RISCOS DE SEGURANÇA

**Documento ID:** DOC-0112
**Nome:** SECURITY_RISKS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar os riscos de segurança conhecidos do KLAWS CRM e seus planos de mitigação.

---

## MATRIZ DE RISCOS

### RISC-001: Service Role Key Exposta

| Campo | Valor |
|-------|-------|
| **Ameaça** | Vazamento da chave de administração do Supabase |
| **Impacto** | Acesso total ao banco, bypass de RLS, criação de usuários |
| **Probabilidade** | Baixa (apenas ambiente local) |
| **Severidade** | ALTA |
| **Status** | Mitigado parcialmente |
| **Controles atuais** | .env.local no .gitignore; chave usada apenas server-side |
| **Mitigação planejada** | Rotacionar antes de produção |

### RISC-002: n8n API Key Exposta

| Campo | Valor |
|-------|-------|
| **Ameaça** | Acesso não autorizado à API do n8n |
| **Impacto** | Gerenciamento de workflows e credenciais |
| **Probabilidade** | Baixa |
| **Severidade** | MÉDIA |
| **Status** | Mitigado parcialmente |
| **Mitigação planejada** | Rotacionar antes de produção |

### RISC-003: Anon Key Expõe Schema

| Campo | Valor |
|-------|-------|
| **Ameaça** | Descoberta da estrutura do banco via OpenAPI |
| **Impacto** | Information disclosure (nomes de tabelas, colunas) |
| **Probabilidade** | Alta (anon key é pública) |
| **Severidade** | MÉDIA |
| **Status** | Aceito (comportamento padrão Supabase) |
| **Mitigação** | Dados não são expostos (RLS filtra); schema estrutural apenas |

### RISC-004: Sem SSL/HTTPS

| Campo | Valor |
|-------|-------|
| **Ameaça** | Interceptação de tráfego (man-in-the-middle) |
| **Impacto** | Exposição de credenciais e dados em trânsito |
| **Probabilidade** | Alta (ambiente local sem SSL) |
| **Severidade** | ALTA |
| **Status** | Não mitigado |
| **Mitigação planejada** | Configurar certificado SSL antes de produção |

### RISC-005: Portas Expostas sem Reverse Proxy

| Campo | Valor |
|-------|-------|
| **Ameaça** | Acesso direto aos containers via rede |
| **Impacto** | Exploração de vulnerabilidades dos serviços |
| **Probabilidade** | Média |
| **Severidade** | ALTA |
| **Status** | Não mitigado |
| **Mitigação planejada** | Adicionar nginx/Caddy como reverse proxy |

### RISC-006: Dev Mode em Produção

| Campo | Valor |
|-------|-------|
| **Ameaça** | Vazamento de informações de debug |
| **Impacto** | Stack traces, rotas de desenvolvimento expostas |
| **Probabilidade** | Certa (se publicado em dev mode) |
| **Severidade** | ALTA |
| **Status** | Não mitigado |
| **Mitigação planejada** | build + start em produção |

### RISC-007: WAHA Sessão Não Conectada

| Campo | Valor |
|-------|-------|
| **Ameaça** | Sessão WhatsApp não autenticada |
| **Impacto** | Mensagens não podem ser recebidas/enviadas |
| **Probabilidade** | Alta |
| **Severidade** | ALTA |
| **Status** | Não mitigado |
| **Mitigação** | Escanear QR code com WhatsApp Business |

### RISC-008: SQLite (n8n) Sem Replicação

| Campo | Valor |
|-------|-------|
| **Ameaça** | Perda de dados do n8n |
| **Impacto** | Perda de workflows, credenciais e execuções |
| **Probabilidade** | Baixa |
| **Severidade** | MÉDIA |
| **Mitigação** | Backup periódico do database.sqlite |

---

## PLANO DE MITIGAÇÃO

| Prioridade | Risco | Ação | Responsável |
|-----------|-------|------|-------------|
| CRITICAL | RISC-004 (SSL) | Configurar certificado | Infraestrutura |
| CRITICAL | RISC-005 (Portas) | Adicionar reverse proxy | Infraestrutura |
| HIGH | RISC-001 (Service Key) | Rotacionar chave | Segurança |
| HIGH | RISC-002 (n8n Key) | Rotacionar chave | Segurança |
| HIGH | RISC-006 (Dev Mode) | build + start | DevOps |
| HIGH | RISC-007 (WAHA) | Escanear QR code | Operações |
| MEDIUM | RISC-003 (Anon Key) | Aceito (monitorar) | — |
| LOW | RISC-008 (SQLite) | Backup automático | Infraestrutura |

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md — Documentação de segurança
- DOC-0111_SECURITY_CONTROLS.md — Controles de segurança
- GO_NOGO_FINAL.md — Decisão de bloqueio

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
