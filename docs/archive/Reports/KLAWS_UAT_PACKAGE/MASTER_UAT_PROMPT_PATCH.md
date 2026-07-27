# PATCH DO MASTER UAT PROMPT

Aplicar estas correções ao `MASTER_UAT_PROMPT.md`:

## Ambiente oficial

- CRM local: `http://localhost:3001`
- Não utilizar `http://localhost:3000` nos testes.
- Endpoints:
  - `http://localhost:3001/api/v1/health`
  - `http://localhost:3001/api/v1/readiness`
  - `http://localhost:3001/api/v1/version`

## Credenciais e integrações

As credenciais abaixo são gerenciadas no n8n e não devem ser consideradas ausentes apenas porque não aparecem no `.env` do CRM:

- Google Calendar OAuth2
- Google Drive OAuth2
- Supabase API/service role
- Google Gemini API

A validação dessas integrações deve ser feita por:

1. verificar a existência da credencial no n8n;
2. verificar quais workflows utilizam a credencial;
3. executar um teste controlado do workflow;
4. registrar execução, resultado e evidência;
5. não exibir tokens, client secrets ou service role.

## Classificação

- Credencial presente no n8n e workflow funcional: `CONFIRMADO`
- Credencial presente, mas workflow não testado: `PARCIALMENTE CONFIRMADO`
- Credencial ausente no n8n: `BLOQUEADO`
- Variável ausente no CRM, mas integração gerenciada no n8n: `NÃO APLICÁVEL AO CRM`

Não classificar como bloqueador a ausência no `.env` do CRM quando a integração está corretamente delegada ao n8n.
