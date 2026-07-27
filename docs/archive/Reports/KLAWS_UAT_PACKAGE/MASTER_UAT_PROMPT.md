# MASTER UAT PROMPT — KLAWS CRM

Execute a homologação funcional sem solicitar confirmação entre os blocos.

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

### Classificação

- Credencial presente no n8n e workflow funcional: `CONFIRMADO`
- Credencial presente, mas workflow não testado: `PARCIALMENTE CONFIRMADO`
- Credencial ausente no n8n: `BLOQUEADO`
- Variável ausente no CRM, mas integração gerenciada no n8n: `NÃO APLICÁVEL AO CRM`

Não classificar como bloqueador a ausência no `.env` do CRM quando a integração está corretamente delegada ao n8n.

## Ordem
1. Executar o preflight.
2. Validar Base e Acesso.
3. Validar Funcionários e Clientes.
4. Validar Comunicação.
5. Validar Agenda.
6. Validar Documentos e OCR.
7. Validar Conciliação.
8. Validar Analytics.
9. Validar Auditoria, backup e restauração.
10. Consolidar o relatório final.

## Arquivos
- `KLAWS_UAT_WORKBOOK.xlsx`
- `UAT_TEST_CASES.csv`
- `UAT_DEFECT_REGISTER.csv`
- `UAT_TEST_PLAN.md`
- `UAT_EXECUTION_GUIDE.md`
- `UAT_EVIDENCE_GUIDE.md`
- `UAT_FINAL_REPORT_TEMPLATE.md`

## Regras de autonomia
- não pedir confirmação entre os testes;
- executar automaticamente tudo o que for seguro e automatizável;
- registrar como `Bloqueado` tudo que exigir credencial, ação humana ou integração indisponível;
- continuar para o caso seguinte após falha não destrutiva;
- abrir defeito para cada caso reprovado;
- não alterar dados de produção;
- usar somente ambiente e dados de homologação;
- não inventar evidências;
- não declarar aprovação sem comprovação;
- não iniciar produção.

## Interrupção obrigatória
Interromper somente diante de:
- risco de perda de dados;
- segredo exposto;
- ação irreversível;
- operação acidental em produção;
- vulnerabilidade crítica ativa;
- risco jurídico ou de privacidade.

## Evidências
Registrar capturas, respostas HTTP, IDs, logs, eventos, arquivos e commits sem expor segredos.

## Resultado final
Gerar `UAT_FINAL_REPORT.md` com:
- indicadores;
- resultado por módulo;
- defeitos;
- bloqueadores;
- integrações;
- backup/restauração;
- segurança;
- decisão objetiva:
  - NO-GO
  - GO PARA CORREÇÃO
  - GO PARA PILOTO
  - GO PARA PRODUÇÃO

`GO PARA PRODUÇÃO` exige todos os casos críticos e altos aprovados, backup/restauração comprovados e integrações essenciais funcionando.
