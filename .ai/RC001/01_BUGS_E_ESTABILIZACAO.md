# 01_BUGS_E_ESTABILIZACAO

## Finalidade

Este documento define o procedimento obrigatório para identificar, reproduzir, corrigir e validar bugs durante a RC-001 do KLAWS CRM.

A RC-001 deve ser executada com foco exclusivo em:

- correção de bugs;
- estabilização;
- conclusão de funcionalidades já iniciadas;
- eliminação de regressões;
- validação ponta a ponta.

Não implementar novas funcionalidades, salvo solicitação expressa do responsável pelo projeto.

---

## 1. Regras obrigatórias

Para cada bug:

1. Reproduzir o problema.
2. Registrar a causa provável.
3. Identificar o ponto exato da falha.
4. Corrigir com a menor alteração possível.
5. Executar teste específico.
6. Executar teste de regressão relacionado.
7. Registrar evidências.
8. Criar commit próprio ou logicamente agrupado.
9. Atualizar o relatório final da RC-001.

Não considerar um bug resolvido apenas porque:

- o build passou;
- o erro desapareceu em um cenário isolado;
- o fluxo executou parcialmente;
- o frontend deixou de exibir erro;
- o n8n terminou a execução sem retornar resposta;
- uma exceção foi mascarada;
- houve alteração de configuração sem validação ponta a ponta.

---

## 2. Prioridade de correção

Executar nesta ordem:

### Prioridade 0 — Bloqueadores

Problemas que impedem uso, resposta, processamento ou autenticação.

### Prioridade 1 — Fluxos principais

Problemas em:

- chat;
- upload;
- OCR;
- comprovantes;
- conciliação;
- agendamentos;
- autenticação;
- APIs;
- webhooks;
- Supabase;
- Google Drive;
- frontend.

### Prioridade 2 — Regressões

Funcionalidades que já funcionavam e deixaram de funcionar.

### Prioridade 3 — Erros de consistência

Mensagens incorretas, estados incoerentes, respostas incompletas e falhas de sincronização.

### Prioridade 4 — Erros visuais e de experiência

Somente após os fluxos funcionais estarem estáveis.

---

## 3. Bugs conhecidos obrigatórios

### BUG-001 — Agente de Comprovante não retorna resposta ao frontend

#### Sintoma

O arquivo é enviado, mas o frontend não recebe uma resposta final válida do fluxo.

#### Verificações obrigatórias

- verificar o webhook de entrada;
- verificar o modo de resposta do webhook;
- verificar se existe `Respond to Webhook`;
- verificar se `responseMode: lastNode` está adequado;
- verificar se o último node sempre produz resposta;
- verificar caminhos de sucesso e erro;
- verificar timeouts;
- verificar se alguma execução fica aguardando indefinidamente;
- verificar se o retorno possui status HTTP e JSON válidos;
- verificar se o frontend trata corretamente resposta, erro e timeout;
- verificar se falhas internas são propagadas;
- verificar se algum node usa `continueOnFail: true` e mascara o erro;
- validar envio de imagem;
- validar envio de PDF;
- validar comprovante válido;
- validar comprovante inválido;
- validar comprovante simplificado;
- validar erro de OCR;
- validar baixa confiança.

#### Critério de aceite

Todo envio deve produzir uma resposta final previsível:

- sucesso;
- baixa confiança;
- comprovante simplificado;
- arquivo inválido;
- falha de processamento;
- timeout controlado.

Nenhum cenário pode deixar o frontend aguardando indefinidamente.

---

### BUG-002 — Chamada interna hardcoded para localhost

#### Sintoma

Workflow ou aplicação utiliza endereço como:

`http://localhost:5678/webhook/comprovante`

Isso pode funcionar apenas em ambiente local específico e falhar em Docker, produção ou rede diferente.

#### Verificações obrigatórias

- localizar todas as URLs hardcoded;
- verificar chamadas internas entre workflows;
- verificar ambiente Docker;
- verificar `WEBHOOK_URL`;
- verificar `N8N_HOST`;
- verificar protocolo e porta;
- verificar URLs públicas;
- verificar URLs internas de container;
- verificar callbacks;
- verificar OAuth redirect URLs.

#### Regra

Não substituir URLs públicas existentes por localhost.

Não alterar URLs funcionais sem necessidade comprovada.

Usar configuração por variável de ambiente quando aplicável.

#### Critério de aceite

A mesma configuração deve funcionar no ambiente real definido pelo projeto, sem dependência indevida de localhost.

---

### BUG-003 — Erros mascarados por continueOnFail

#### Sintoma

O fluxo continua após falha e aparenta sucesso, embora algum node tenha falhado.

#### Verificações obrigatórias

- localizar todos os usos de `continueOnFail`;
- verificar se o uso é intencional;
- verificar tratamento explícito de erro;
- garantir que o frontend receba erro real;
- garantir que logs registrem a causa;
- garantir que dados inválidos não sejam salvos como sucesso.

#### Critério de aceite

Falhas devem seguir uma rota explícita de erro e produzir resposta coerente.

---

### BUG-004 — Roteamento incorreto por tipo de arquivo

#### Sintoma

O Master Router ou fluxo equivalente deixa de encaminhar corretamente:

- imagem;
- PDF;
- XLS;
- XLSX;
- CSV;
- texto.

#### Verificações obrigatórias

- verificar MIME type;
- verificar extensão;
- verificar nome do arquivo;
- verificar múltiplos arquivos;
- verificar ausência de arquivo;
- verificar arquivos com MIME genérico;
- verificar PDF enviado como octet-stream;
- verificar imagem JPEG/PNG;
- verificar planilhas;
- verificar texto puro;
- verificar fallback.

#### Resultado esperado

- imagem/PDF → Agente de Comprovante/OCR;
- XLS/XLSX/CSV → Agente de Conciliação;
- texto → agente de atendimento apropriado;
- arquivo não suportado → resposta de erro clara.

---

### BUG-005 — Webhooks desaparecem após reinicialização

#### Sintoma

Alguns webhooks deixam de responder após restart do n8n.

#### Verificações obrigatórias

- verificar `webhookId`;
- verificar ativação dos workflows;
- verificar persistência no banco do n8n;
- verificar registro após restart;
- verificar uso de URL de teste versus produção;
- verificar configuração do container;
- verificar `WEBHOOK_URL`;
- verificar se scripts de re-registro ainda são necessários;
- validar restart real do serviço.

#### Critério de aceite

Após reiniciar o n8n, todos os webhooks de produção devem continuar acessíveis.

---

### BUG-006 — Timeout sem tratamento

#### Sintoma

Frontend ou workflow aguarda indefinidamente ou encerra sem mensagem útil.

#### Verificações obrigatórias

- timeout do frontend;
- timeout de API;
- timeout de HTTP Request;
- timeout de OCR;
- timeout de IA;
- timeout de subworkflow;
- retry;
- resposta em caso de indisponibilidade.

#### Critério de aceite

Todo timeout deve resultar em estado final, log e resposta clara ao usuário.

---

### BUG-007 — Resposta inconsistente entre frontend, API e n8n

#### Sintoma

Cada camada utiliza formato diferente, dificultando tratamento de sucesso e erro.

#### Padronização mínima esperada

```json
{
  "success": true,
  "status": "processed",
  "message": "Processamento concluído.",
  "data": {},
  "error": null,
  "requestId": "..."
}
```

Em erro:

```json
{
  "success": false,
  "status": "error",
  "message": "Não foi possível concluir o processamento.",
  "data": null,
  "error": {
    "code": "PROCESSING_ERROR",
    "details": "..."
  },
  "requestId": "..."
}
```

Não expor segredos, tokens, credenciais ou stack trace sensível ao frontend.

---

## 4. Investigação automática de bugs adicionais

Além dos bugs conhecidos, executar busca por:

- TODO;
- FIXME;
- HACK;
- XXX;
- código comentado;
- funções incompletas;
- mocks ativos;
- retornos temporários;
- dados hardcoded;
- URLs hardcoded;
- credenciais hardcoded;
- tratamento vazio de exceção;
- `catch` sem ação;
- promises sem `await`;
- estados impossíveis;
- rotas sem autenticação;
- APIs sem validação;
- páginas quebradas;
- imports não utilizados;
- endpoints não chamados;
- workflows inativos;
- nodes desconectados;
- caminhos de erro sem resposta;
- queries Supabase incompatíveis;
- upload sem validação;
- arquivos não persistidos;
- falhas de permissão;
- falhas de RLS;
- problemas de CORS;
- falhas de serialização;
- inconsistências de timezone;
- divergências de nomes de campos.

Cada problema encontrado deve ser classificado como:

- bug confirmado;
- risco;
- melhoria futura;
- falso positivo.

Corrigir apenas bugs confirmados e riscos diretamente relacionados à estabilidade da RC-001.

---

## 5. Método de reprodução

Para cada bug, registrar:

- identificador;
- título;
- ambiente;
- pré-condições;
- passos para reproduzir;
- resultado atual;
- resultado esperado;
- evidência;
- causa raiz;
- correção aplicada;
- testes executados;
- resultado final.

Modelo:

```text
ID:
Título:
Ambiente:
Pré-condições:
Passos:
Resultado atual:
Resultado esperado:
Causa raiz:
Correção:
Teste específico:
Teste de regressão:
Status:
```

---

## 6. Restrições técnicas obrigatórias

### Credenciais

- preservar IDs existentes;
- não recriar credenciais;
- não substituir credenciais configuradas;
- não remover credenciais funcionais;
- não expor segredos em logs, commits ou relatórios.

### URLs

- preservar URLs públicas;
- preservar ngrok quando ainda for o endereço operacional;
- preservar callbacks válidos;
- preservar OAuth redirect URLs;
- não trocar URL pública por localhost;
- não introduzir nova URL sem necessidade.

### Banco de dados

- não apagar dados;
- não resetar tabelas;
- não alterar schema sem necessidade;
- não executar migração destrutiva;
- não modificar RLS sem teste;
- documentar qualquer alteração indispensável.

### n8n

- preservar credential IDs;
- preservar workflow IDs quando possível;
- preservar webhook paths;
- não duplicar workflows;
- não importar workflows por cima sem backup;
- testar workflows ativos após alterações;
- garantir resposta em todos os caminhos.

### Frontend

- não ocultar erro real;
- não simular sucesso;
- não deixar loading infinito;
- não quebrar compatibilidade com API;
- não alterar UX sem necessidade funcional.

---

## 7. Política de correção

Aplicar sempre a menor correção segura.

Evitar:

- refatorações extensas;
- reescrita de módulos inteiros;
- troca de framework;
- troca de biblioteca;
- mudança de arquitetura;
- alteração de padrão funcional sem necessidade;
- criação de abstrações prematuras.

Refatorar apenas quando:

- a correção local for insegura;
- houver duplicação diretamente responsável pelo bug;
- a estrutura atual impedir teste ou tratamento correto;
- houver justificativa técnica registrada.

---

## 8. Teste mínimo por correção

Após cada correção:

1. teste específico do bug;
2. teste do fluxo anterior;
3. teste do fluxo de erro;
4. teste de integração relacionado;
5. build;
6. lint;
7. testes automatizados disponíveis.

Para alterações em n8n:

1. validar JSON;
2. importar em ambiente seguro;
3. ativar;
4. executar cenário real;
5. validar saída;
6. reiniciar n8n quando relacionado a webhook;
7. executar novamente.

---

## 9. Evidências obrigatórias

Registrar conforme aplicável:

- ID da execução n8n;
- horário;
- entrada;
- saída;
- status HTTP;
- trecho de log sem segredo;
- screenshot;
- payload sanitizado;
- teste automatizado;
- comando executado;
- resultado do build;
- resultado do lint;
- resultado do secret scan.

---

## 10. Critério de bloqueio real

O agente só deve parar antes de concluir quando houver:

- ausência de credencial necessária;
- serviço externo indisponível por período prolongado;
- necessidade de decisão de produto;
- risco de perda de dados;
- conflito de arquitetura não resolvível com segurança;
- necessidade de permissão que o agente não possui;
- branch protection impedindo ação final;
- dependência de informação exclusivamente humana.

Antes de declarar bloqueio:

1. investigar;
2. tentar alternativa segura;
3. registrar evidências;
4. avançar nos demais itens independentes;
5. deixar instrução objetiva para desbloqueio.

---

## 11. Condição de conclusão

A etapa de bugs e estabilização somente estará concluída quando:

- todos os bugs conhecidos tiverem status;
- todos os bugs bloqueadores estiverem corrigidos;
- regressões críticas estiverem eliminadas;
- fluxos principais responderem corretamente;
- webhooks permanecerem funcionais após restart;
- erros não forem mascarados;
- frontend não ficar em loading infinito;
- build, lint e testes estiverem aprovados;
- secret scan não apontar segredo real;
- relatório final estiver completo.

---

## 12. Saída esperada

Ao finalizar este documento, produzir uma tabela contendo:

| ID | Bug | Prioridade | Causa raiz | Correção | Testes | Status |
|---|---|---:|---|---|---|---|

Status permitidos:

- corrigido;
- validado;
- bloqueado;
- não reproduzido;
- falso positivo.

Não encerrar a RC-001 com bug crítico classificado apenas como “não reproduzido” sem evidências suficientes.
