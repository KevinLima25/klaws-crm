# PACOTE MESTRE — Integração OpenCode no OmniAntigravity

## Objetivo

Orientar o DeepSeek/OpenCode a analisar, implementar, testar e documentar uma integração nativa entre o OmniAntigravity Remote Chat e o servidor local do OpenCode, preservando o funcionamento atual do Omni.

Este documento deve ser fornecido integralmente ao agente. Ele deve executar as etapas sequencialmente e de forma autônoma, sem pedir confirmação entre fases, exceto diante de risco real de perda de dados, exposição de credenciais, alteração destrutiva fora do escopo ou impossibilidade técnica comprovada.

## Contexto do ambiente

- Windows.
- Projeto principal: `C:\KLAWS`.
- Configuração do Omni: `C:\Users\User\OmniKLAWS`.
- Omni na porta `4747`.
- AntiGravity IDE por CDP na porta `7800`.
- OpenCode atualmente usado pela TUI dentro do terminal integrado do AntiGravity.
- n8n na porta `5678`, exposto separadamente pelo ngrok; não alterar.
- Workspace inicialmente permitido: somente `C:\KLAWS` e subdiretórios.

## Resultado final obrigatório

Adicionar ao Omni um modo nativo **OpenCode**, capaz de:

1. Conectar-se a um servidor OpenCode local.
2. Listar sessões.
3. Exibir projeto, diretório, título, estado e última atividade.
4. Selecionar uma sessão existente.
5. Criar sessão no workspace autorizado.
6. Enviar mensagens.
7. Exibir respostas e eventos progressivamente.
8. Exibir estado de execução.
9. Interromper execução.
10. Restaurar a sessão selecionada após recarregar a página.
11. Compartilhar a mesma sessão usada no terminal.
12. Preservar integralmente o modo atual de chat do AntiGravity.
13. Não automatizar cliques, foco, teclado ou leitura visual da TUI.
14. Não expor a porta OpenCode diretamente à internet.

Arquitetura esperada:

```text
Celular
  ↓ HTTPS/WebSocket
Túnel público
  ↓
Omni :4747
  ↓ HTTP/SSE local
OpenCode Server 127.0.0.1:4096
  ↓
Sessões OpenCode / modelo já configurado

AntiGravity Terminal
  ↓
opencode attach http://127.0.0.1:4096
```

## Restrições obrigatórias

Não alterar ou quebrar:

- n8n na porta `5678`;
- ngrok usado pelo n8n;
- CDP na porta `7800`;
- Omni na porta `4747`;
- autenticação atual do Omni;
- Files, Terminal, Git, Assist, Stats, Timeline e Screen;
- chat nativo do AntiGravity;
- configuração de modelos/provedores do OpenCode;
- arquivos do KLAWS fora do necessário.

Não fazer:

- bind do OpenCode em `0.0.0.0`;
- túnel direto para `4096`;
- automação visual da TUI;
- credenciais no frontend;
- senhas em logs;
- senha hardcoded;
- rotas OpenCode inventadas;
- alterações destrutivas sem backup;
- `git reset --hard` ou exclusão de trabalho existente.

## Fontes técnicas a validar

Antes de editar:

```cmd
opencode --version
opencode --help
opencode serve --help
opencode attach --help
```

Iniciar uma instância local e consultar a especificação real:

```text
http://127.0.0.1:4096/doc
```

Usar como fonte de verdade:

1. repositório local realmente executado do Omni;
2. versão instalada do OpenCode;
3. OpenAPI local;
4. SDK oficial `@opencode-ai/sdk`;
5. documentação oficial Server, SDK e CLI.

Se houver divergência, adaptar à versão local e registrar.

## Estratégia de implementação

Criar um adaptador isolado, por exemplo:

```text
src/opencode/
  client.js
  service.js
  events.js
  validation.js
  types.js
```

Responsabilidades:

- `client.js`: SDK/HTTP, Basic Auth, timeouts.
- `service.js`: sessões, mensagens e cancelamento.
- `events.js`: SSE, reconexão, deduplicação e distribuição ao navegador.
- `validation.js`: workspace, IDs e payloads.
- `types.js`: contratos JSDoc no padrão do projeto.

Evitar concentrar tudo em `src/server.js`.

### Transporte

Preferir:

- Omni backend → OpenCode: SDK oficial ou HTTP segundo a OpenAPI local;
- OpenCode → Omni backend: SSE;
- Omni backend → navegador: WebSocket existente ou mecanismo equivalente já usado.

Implementar timeout, reconexão com backoff, cancelamento, encerramento limpo, deduplicação, limite de payload e erros legíveis.

### Segurança

O OpenCode deve ouvir somente em:

```text
127.0.0.1:4096
```

Usar autenticação local:

```text
OPENCODE_SERVER_USERNAME=opencode
OPENCODE_SERVER_PASSWORD=<segredo forte>
```

O frontend nunca recebe essas credenciais.

Validar o caminho canônico da sessão e permitir apenas `C:\KLAWS` e subdiretórios. Bloquear `..`, junctions/symlinks que escapem da raiz, UNC, outras unidades e bypass por capitalização.

## Variáveis de ambiente

Adicionar ao `.env.example`, sem credenciais reais:

```dotenv
OPENCODE_ENABLED=true
OPENCODE_HOST=127.0.0.1
OPENCODE_PORT=4096
OPENCODE_BASE_URL=http://127.0.0.1:4096
OPENCODE_SERVER_USERNAME=opencode
OPENCODE_SERVER_PASSWORD=
OPENCODE_WORKSPACE_ROOT=C:\KLAWS
OPENCODE_REQUEST_TIMEOUT_MS=30000
OPENCODE_RECONNECT_MIN_MS=1000
OPENCODE_RECONNECT_MAX_MS=30000
```

Quando `OPENCODE_ENABLED=false`, o Omni deve funcionar exatamente como antes.

## Interface móvel

Adicionar seletor:

```text
AntiGravity | OpenCode
```

No modo OpenCode mostrar:

- conectado, reconectando ou offline;
- seletor de sessão;
- atualizar;
- nova sessão;
- título;
- workspace;
- modelo/provedor quando disponível;
- histórico;
- campo de mensagem;
- enviar;
- interromper;
- indicador de execução;
- eventos resumidos de ferramentas e arquivos;
- erros recuperáveis.

Persistir apenas modo e ID da sessão no armazenamento local. Nunca guardar senha. Manter CSP sem JavaScript inline e layout mobile-first.

## Compartilhamento com o terminal

Inicialização recomendada:

```cmd
opencode serve --hostname 127.0.0.1 --port 4096
```

No terminal do AntiGravity:

```cmd
opencode attach http://127.0.0.1:4096
```

Com autenticação, usar variáveis de ambiente antes do attach.

Confirmar na prática:

1. sessão criada no terminal aparece no Omni;
2. mensagem do Omni chega à mesma sessão;
3. resposta é visível nos dois clientes;
4. não há duplicação acidental de sessão.

## Atualização do BAT

Localizar o BAT real e modificar com cautela.

Fluxo:

1. carregar `.env`;
2. detectar projeto;
3. verificar dependências;
4. testar `127.0.0.1:4096/global/health`;
5. iniciar OpenCode Server se necessário;
6. aguardar health check com timeout;
7. iniciar AntiGravity/CDP pela lógica existente;
8. iniciar Omni pela lógica existente;
9. iniciar o túnel do Omni pela lógica existente;
10. mostrar resumo final.

Evitar instâncias duplicadas. Salvar saída em:

```text
C:\Users\User\OmniKLAWS\logs\opencode-server.log
```

Nunca registrar senha. Se o OpenCode falhar, o modo AntiGravity deve continuar disponível e o modo OpenCode deve aparecer offline.

## Rotas internas do Omni

Criar rotas protegidas pela autenticação atual, equivalentes a:

```text
GET    /api/opencode/health
GET    /api/opencode/sessions
POST   /api/opencode/sessions
GET    /api/opencode/sessions/:id
GET    /api/opencode/sessions/:id/messages
POST   /api/opencode/sessions/:id/messages
POST   /api/opencode/sessions/:id/abort
GET    /api/opencode/events
```

Essas são rotas internas do Omni, não rotas presumidas do OpenCode. Validar payloads, workspace, erros, códigos HTTP, rate limit e ocultação de detalhes sensíveis.

## Compatibilidade e rollback

Antes de editar:

1. `git status`;
2. registrar branch atual;
3. preservar mudanças existentes;
4. criar `feat/opencode-native-integration`;
5. fazer backup de configurações externas ao Git.

Rollback mínimo:

```text
OPENCODE_ENABLED=false
```

Reiniciar o Omni e confirmar retorno integral ao comportamento anterior. Não remover código CDP.

## Testes obrigatórios

### Unitários

- normalização de caminho Windows;
- path traversal;
- workspace externo;
- autenticação do cliente;
- timeout;
- reconexão;
- deduplicação;
- transformação de mensagens;
- erros de API;
- feature flag desligada.

### Integração

- health check;
- projetos;
- sessões;
- criar sessão;
- enviar prompt;
- receber eventos;
- histórico;
- interromper;
- reconectar;
- sessão inexistente;
- servidor offline;
- credencial incorreta.

### Regressão

Executar toda a suíte do Omni e validar login, chat AntiGravity, troca de modelo, Files, Terminal, Git, upload, WebSocket, CSP, mobile e túnel.

### Teste final real

No computador:

```cmd
opencode attach http://127.0.0.1:4096
```

No celular:

1. entrar no Omni;
2. escolher OpenCode;
3. selecionar a mesma sessão;
4. enviar mensagem;
5. observar resposta;
6. continuar no terminal;
7. interromper uma tarefa de teste;
8. recarregar;
9. confirmar restauração da sessão.

## Critérios de aceite

- [ ] Omni inicia sem erro.
- [ ] OpenCode Server inicia sem duplicidade.
- [ ] Porta 4096 somente em `127.0.0.1`.
- [ ] Porta 4096 não exposta pelo túnel.
- [ ] Modo AntiGravity preservado.
- [ ] Modo OpenCode acessível no celular.
- [ ] Sessões reais listadas.
- [ ] Mesma sessão no terminal e celular.
- [ ] Mensagens na sessão correta.
- [ ] Respostas atualizadas de forma confiável.
- [ ] Interrupção funciona.
- [ ] Reconexão funciona.
- [ ] Workspace externo bloqueado.
- [ ] Credenciais ausentes do frontend e logs.
- [ ] Testes existentes passam.
- [ ] Novos testes passam.
- [ ] BAT inicia corretamente.
- [ ] Documentação atualizada.
- [ ] Rollback por feature flag funciona.

## Política de autonomia

Executar todas as fases sem pedir autorização intermediária.

Ao encontrar erro:

1. diagnosticar;
2. consultar logs;
3. consultar OpenAPI local;
4. corrigir;
5. repetir o teste;
6. registrar a solução.

Pode instalar dependências estritamente necessárias no repositório do Omni.

Não pode apagar credenciais, trocar modelo/provedor, alterar n8n/ngrok, publicar, fazer merge na principal ou usar comandos destrutivos.

Quando houver duas opções válidas, escolher a mais simples, oficial, reversível, desacoplada e testável.

## Sequência automática

### Fase A — Descoberta

- localizar repositório realmente executado;
- verificar remote, branch e alterações;
- mapear backend, frontend, WebSocket, auth e workspace;
- verificar versão OpenCode;
- iniciar servidor temporário;
- inspecionar OpenAPI;
- elaborar plano interno.

### Fase B — Backend

- configuração;
- SDK se compatível;
- cliente e serviço;
- eventos;
- validação;
- rotas;
- logs seguros;
- testes.

### Fase C — Frontend

- seletor;
- sessões;
- histórico;
- envio;
- atualização/streaming;
- interrupção;
- reconexão;
- persistência segura;
- CSS mobile;
- CSP.

### Fase D — Inicialização

- BAT;
- health check;
- prevenção de duplicidade;
- logs;
- fallback;
- `.env.example`.

### Fase E — Validação

- lint;
- testes;
- smoke tests;
- terminal + celular;
- regressão;
- correções até passar.

### Fase F — Entrega

- README;
- documento técnico;
- relatório;
- diff;
- commits pequenos;
- não fazer merge.

## Commits esperados

```text
feat(opencode): add local server client and configuration
feat(opencode): add session APIs and event streaming
feat(ui): add OpenCode mobile session interface
feat(launcher): manage OpenCode server lifecycle
test(opencode): cover security, sessions and reconnection
docs(opencode): document setup, usage and rollback
```

Não incluir `.env`, senhas, logs ou temporários.

## Relatório final obrigatório

Criar:

```text
OPEN_CODE_OMNI_INTEGRATION_REPORT.md
```

Com resumo, versões, arquitetura, endpoints reais, arquivos alterados, dependências, variáveis, comandos, testes, resultado terminal/celular, segurança, limitações, problemas, rollback, próximos passos e commits.

## Instrução final ao agente

Comece agora pela descoberta do ambiente real. Não assuma nomes de arquivos ou endpoints. Valide tudo na instalação local. Implemente em etapas, teste após cada etapa e corrija os erros. Preserve completamente o Omni atual e mantenha a integração OpenCode desativável por feature flag.

A tarefa não termina quando o código compila. Termina quando a mesma sessão OpenCode puder ser usada pelo terminal do AntiGravity e pelo celular através do Omni, com autenticação, reconexão, interrupção, restrição de workspace, testes e documentação funcionando.
