# 06_MAPA_DA_ARQUITETURA

## Finalidade

Este documento orienta a investigação técnica da RC-001 no projeto KLAWS CRM.

Ele não autoriza mudança de arquitetura. Seu objetivo é ajudar o agente executor a:

- compreender o caminho dos dados;
- localizar a origem provável de falhas;
- validar integrações ponta a ponta;
- evitar correções isoladas que provoquem regressões;
- preservar decisões já adotadas no projeto.

Antes de modificar qualquer componente, confirmar a implementação real existente no repositório e no ambiente.

Quando houver divergência entre este documento e o código funcional atual:

1. não alterar automaticamente;
2. registrar a divergência;
3. identificar qual comportamento está efetivamente em uso;
4. preservar o comportamento funcional;
5. corrigir apenas o necessário para a RC-001.

---

# 1. Visão geral

Arquitetura lógica esperada:

```text
Usuário
  │
  ▼
Frontend KLAWS CRM
  │
  ├── Texto
  ├── Arquivos
  └── Ações administrativas
  │
  ▼
APIs internas Next.js
  │
  ├── Validação
  ├── Autorização por cargo
  ├── FormData / JSON
  └── Encaminhamento
  │
  ▼
n8n — Master Router
  │
  ├── Texto ───────────────► Agente de Atendimento
  ├── Imagem/PDF ──────────► Agente de Comprovante / OCR
  └── XLS/XLSX/CSV ────────► Agente de Conciliação
  │
  ├── Supabase
  ├── Google Drive
  ├── Google Calendar
  └── Serviços de IA já configurados
  │
  ▼
Resposta padronizada
  │
  ▼
Frontend
```

---

# 2. Princípios arquiteturais já definidos

## 2.1 Armazenamento

### Supabase

Usar para:

- dados estruturados;
- mensagens;
- configurações;
- resultados processados;
- status;
- auditoria;
- metadados;
- referências de arquivos;
- fotos de perfil, quando já adotado pelo projeto.

Não usar o Supabase como destino principal de arquivos pesados quando o fluxo definido utiliza Google Drive.

### Google Drive

Usar para:

- PDFs;
- imagens;
- planilhas;
- comprovantes;
- arquivos pesados;
- arquivos processados ou originais quando o fluxo já prevê armazenamento.

### Regra

Não mover arquivos entre Supabase e Google Drive durante a RC-001 sem necessidade comprovada.

---

## 2.2 Permissões

As permissões operacionais são definidas por cargo.

Não criar exceções individuais durante a RC-001.

O perfil SUPER ADMIN é técnico e pode ter acesso total a:

- integrações;
- logs;
- backups;
- banco de dados;
- manutenção;
- configurações técnicas.

A auditoria completa deve permanecer restrita ao nível de líder ou superior, conforme implementação existente.

---

## 2.3 Identificador operacional

A matrícula é um identificador central e imutável nos fluxos que dependem dela.

Não:

- recalcular matrícula;
- substituir matrícula por nome;
- remover matrícula de relacionamentos;
- alterar seu formato;
- usar nome como chave principal quando matrícula estiver disponível.

---

# 3. Camada de frontend

## Responsabilidades

- exibir a interface;
- coletar entrada do usuário;
- enviar texto e arquivos;
- exibir progresso;
- exibir respostas;
- tratar erros;
- controlar permissões visuais;
- consumir APIs internas;
- evitar chamadas diretas indevidas a serviços protegidos.

## Fluxos principais já conhecidos

### Chat v2

Deve aceitar, conforme implementação já iniciada:

- texto;
- até 5 arquivos;
- PDF;
- JPG;
- JPEG;
- PNG;
- XLS;
- XLSX;
- CSV.

O envio de arquivos deve utilizar `FormData` quando necessário.

### Administração de agentes

Página esperada:

```text
/admin/agentes
```

Finalidade:

- exibir matriz de cargos e agentes;
- permitir ativar ou desativar agentes conforme cargo;
- persistir alterações;
- respeitar permissões.

Agentes conhecidos:

- Comprovante / OCR;
- Conciliação;
- Atendimento.

### API conhecida

```text
GET /api/agentes-config
PUT /api/agentes-config
```

A implementação real deve ser confirmada no repositório.

## Pontos de investigação

- componentes de chat;
- hooks de envio;
- estado de loading;
- tratamento de timeout;
- parsing da resposta;
- preview de arquivos;
- limite de arquivos;
- validação de extensão e MIME;
- histórico;
- autenticação;
- sidebar;
- proteção de rotas;
- tela de agentes;
- chamadas às APIs internas.

## Erros típicos

- loading infinito;
- resposta válida descartada;
- erro HTTP tratado como sucesso;
- envio duplicado;
- arquivo sem MIME reconhecido;
- `FormData` transformado incorretamente em JSON;
- URL do webhook hardcoded;
- estado local diferente do valor persistido;
- autorização somente visual, sem proteção no servidor.

---

# 4. Camada de APIs Next.js

## Responsabilidades

- validar entrada;
- autenticar usuário;
- autorizar por cargo;
- proteger segredos;
- encaminhar requisições;
- padronizar respostas;
- tratar timeout;
- impedir exposição de stack trace sensível;
- acessar Supabase quando aplicável.

## APIs conhecidas

### Agentes

```text
GET /api/agentes-config
PUT /api/agentes-config
```

Comportamento esperado:

- buscar configuração existente;
- atualizar configurações em lote;
- fazer upsert quando necessário;
- validar formato;
- respeitar autorização;
- retornar JSON consistente.

## Pontos de investigação

- rotas sob `app/api`, `pages/api` ou estrutura equivalente;
- variáveis de ambiente;
- cliente Supabase servidor;
- autenticação;
- cookies ou tokens;
- chamadas ao n8n;
- serialização;
- tratamento de arquivos;
- timeout;
- retry;
- CORS;
- mensagens de erro.

## Regra de segurança

Nunca enviar ao navegador:

- service role key;
- tokens privados;
- credenciais do n8n;
- credenciais do Google;
- stack trace com segredo;
- variáveis de ambiente privadas.

---

# 5. Camada de orquestração n8n

## 5.1 Workflow mestre

Nome conhecido:

```text
CRM Chat v2 (Master Router)
```

Webhook conhecido logicamente:

```text
/crm-chat-v2
```

Confirmar o path real antes de qualquer alteração.

## Responsabilidades

- receber texto e arquivos;
- validar payload;
- registrar buffer quando aplicável;
- aguardar janela de agrupamento;
- verificar buffer;
- identificar tipo de entrada;
- encaminhar ao agente correto;
- receber resultado;
- responder ao chamador.

## Fluxo conhecido

```text
Webhook
  │
  ▼
Buffer de mensagens
  │
  ▼
Wait aproximado de 30 segundos
  │
  ▼
Verificação do buffer
  │
  ▼
Switch por tipo
  ├── Imagem/PDF → Agente Comprovante
  ├── XLS/XLSX/CSV → Agente Conciliação
  └── Texto → Agente de Atendimento
  │
  ▼
Resposta final
```

Confirmar se o buffer e o tempo de espera continuam ativos e necessários na implementação atual.

## Pontos críticos

- `responseMode`;
- `Respond to Webhook`;
- último node;
- caminhos sem saída;
- timeout;
- erro mascarado;
- `continueOnFail`;
- `webhookId`;
- ativação;
- URL de teste versus produção;
- chamadas a subworkflows;
- múltiplos arquivos;
- correlação entre pedido e resposta;
- registros duplicados no buffer;
- corrida entre execuções.

---

# 6. Agente de Comprovante / OCR

## Responsabilidade

Receber imagem ou PDF de comprovante e:

1. extrair conteúdo;
2. interpretar campos;
3. validar favorecido;
4. avaliar confiança;
5. identificar comprovante simplificado;
6. sinalizar necessidade de conferência humana;
7. impedir falso sucesso;
8. retornar resultado estruturado;
9. salvar dados e arquivos quando o fluxo já estiver implementado para isso.

## Campos que podem ser relevantes

Confirmar no código e nos workflows:

- valor;
- data;
- horário;
- nome do pagador;
- documento do pagador;
- favorecido;
- CNPJ;
- razão social;
- banco;
- identificador da transação;
- tipo PIX ou TED;
- confiança;
- status de conferência.

## Regra de favorecido

Antes de arquivar ou aceitar como comprovante válido, verificar quando possível:

- CNPJ;
- razão social;
- destinatário.

Não aceitar automaticamente documento incompatível com o favorecido esperado.

## Comprovante simplificado

Quando somente estiverem visíveis dados como:

- valor;
- horário;
- razão social;
- CNPJ;

o resultado deve ser direcionado para conferência humana.

Não inventar campos ausentes.

## Baixa confiança

O limiar existente deve ser preservado, salvo erro comprovado.

Valor mencionado anteriormente como referência:

```text
80%
```

Confirmar no workflow atual.

## Armazenamento esperado

- arquivo pesado → Google Drive;
- dados e metadados → Supabase.

## Riscos conhecidos

- OCR termina, mas não retorna ao frontend;
- parser depende de formato rígido;
- PDF não convertido;
- imagem sem binário;
- baixa confiança tratada como sucesso;
- comprovante simplificado arquivado sem revisão;
- erro mascarado por `continueOnFail`;
- chamada interna para localhost;
- arquivo salvo sem metadados;
- metadados salvos sem arquivo;
- duplicidade não verificada.

---

# 7. Agente de Conciliação

## Responsabilidade

Processar planilhas e cruzar:

- planilha principal de baixas;
- extrato bancário;
- comprovantes;
- matrículas;
- valores;
- datas;
- divergências.

## Entradas esperadas

- XLS;
- XLSX;
- CSV.

## Regras operacionais conhecidas

- a planilha principal pode ser sobrescrita diariamente;
- o histórico bancário pode abranger aproximadamente 1 a 3 meses;
- a matrícula é a chave operacional;
- comprovante já utilizado deve ser sinalizado;
- item sem baixa deve ser destacado;
- divergências devem ser exibidas;
- não realizar baixa automática incerta sem fluxo de revisão.

## Pontos de investigação

- parser de cada formato;
- cabeçalho;
- colunas mescladas;
- normalização de valores;
- datas brasileiras;
- separador decimal;
- encoding;
- linhas vazias;
- nomes duplicados;
- matrículas ausentes;
- extrato com descrições diferentes;
- comprovantes duplicados;
- idempotência;
- persistência.

## Riscos

- associar pelo nome quando existe matrícula;
- considerar R$ 1.234,56 como 1.23456;
- converter data no timezone errado;
- ignorar linha por coluna mesclada;
- processar arquivo duas vezes;
- sobrescrever histórico;
- marcar divergência como conciliada;
- usar RAG como verificação determinística de duplicidade.

A anti-duplicidade deve depender de identificadores e dados estruturados sempre que possível.

---

# 8. Supabase

## Tabelas previamente mencionadas

Confirmar nomes e estrutura reais:

- `message_buffer`;
- `comprovantes`;
- `agentes_config`;
- `chat_messages`.

Podem existir outras tabelas.

## Pontos de investigação

- migrations;
- schema;
- chaves;
- relacionamentos;
- índices;
- upserts;
- políticas RLS;
- service role;
- cliente servidor;
- cliente navegador;
- erros de permissão;
- timezone;
- campos obrigatórios;
- duplicidade.

## Regras da RC-001

- não apagar dados;
- não recriar tabelas;
- não resetar banco;
- não substituir projeto Supabase;
- não desativar RLS globalmente;
- não usar service role no frontend;
- não criar migration destrutiva.

Quando uma mudança de schema for indispensável:

1. justificar;
2. criar migration reversível;
3. preservar dados;
4. testar;
5. registrar no PR.

---

# 9. Google Drive

## Responsabilidade

Armazenar arquivos pesados relacionados a:

- comprovantes;
- imagens;
- PDFs;
- planilhas;
- resultados exportáveis.

## Pontos de investigação

- OAuth;
- redirect URI;
- escopos;
- pasta de destino;
- nome do arquivo;
- MIME type;
- permissão;
- ID do arquivo;
- link salvo;
- tratamento de duplicidade;
- falha parcial.

## Regra crítica

As credenciais Google/Gemini já configuradas e funcionais no n8n devem ser preservadas.

Não:

- recriar credenciais;
- trocar credential ID;
- remover credenciais;
- substituir OAuth;
- alterar redirect URI sem evidência;
- concluir que chave está ausente apenas por erro de execução.

Investigar primeiro:

- escopo;
- token expirado;
- redirect URI;
- variável;
- permissão da pasta;
- node;
- payload;
- ambiente.

---

# 10. Google Calendar e atendimento

O agente de atendimento pode utilizar Google Calendar.

## Fluxo operacional conhecido para cancelamentos

Expediente:

```text
08:00–11:30
13:45–17:30
```

Slots:

```text
30 minutos
```

Limite:

```text
máximo de 10 agendamentos por dia
```

Pausa:

```text
11:30–13:45
```

Regra:

1. consultar agenda antes de criar;
2. não criar em conflito;
3. não criar fora do expediente;
4. não exceder limite diário;
5. quando indisponível, sugerir 3 horários no próximo dia útil.

Durante a RC-001, corrigir apenas o fluxo já iniciado.

Não expandir o módulo de agenda com funcionalidades novas.

---

# 11. Integração entre frontend e n8n

## Caminho esperado

```text
Frontend
  │
  ▼
API interna ou webhook público autorizado
  │
  ▼
Master Router
  │
  ▼
Agente específico
  │
  ▼
Resposta padronizada
  │
  ▼
Frontend
```

## Contrato mínimo sugerido

Sucesso:

```json
{
  "success": true,
  "status": "processed",
  "message": "Processamento concluído.",
  "data": {},
  "error": null,
  "requestId": "identificador"
}
```

Erro:

```json
{
  "success": false,
  "status": "error",
  "message": "Não foi possível concluir o processamento.",
  "data": null,
  "error": {
    "code": "PROCESSING_ERROR",
    "details": "Descrição sanitizada"
  },
  "requestId": "identificador"
}
```

Ajustar ao contrato real existente, evitando quebra de compatibilidade.

---

# 12. URLs, Docker e ngrok

## Ambiente conhecido

- n8n local em Docker;
- acesso público por ngrok ou configuração externa equivalente;
- frontend planejado ou executado no Vercel;
- webhooks públicos dependem da URL externa correta.

## Regras

- não trocar URL pública por localhost;
- não hardcodar ngrok em múltiplos arquivos;
- respeitar `WEBHOOK_URL`;
- validar `N8N_HOST`;
- validar protocolo;
- validar porta;
- distinguir acesso do navegador, host e container;
- preservar callback OAuth funcional.

## Diferença de contexto

```text
localhost no navegador
```

aponta para a máquina do usuário.

```text
localhost dentro do container
```

aponta para o próprio container.

Uma chamada entre containers pode exigir:

- nome do serviço Docker;
- rede Docker;
- host gateway;
- URL pública.

Confirmar a topologia real antes de corrigir.

---

# 13. Observabilidade e auditoria

## Registrar

- request ID;
- workflow;
- execução;
- horário;
- status;
- duração;
- categoria do erro;
- referência do arquivo;
- usuário ou cargo quando permitido;
- resultado.

## Não registrar

- token;
- senha;
- API key;
- cookie de sessão;
- conteúdo integral sensível;
- CPF completo sem necessidade;
- credencial;
- service role key.

## Auditoria

A timeline completa deve continuar limitada a líder ou superior, conforme regra do projeto.

---

# 14. Ordem de investigação por sintoma

## Frontend em loading infinito

1. verificar Network;
2. verificar status HTTP;
3. verificar timeout;
4. verificar API;
5. verificar execução n8n;
6. verificar resposta do último node;
7. verificar `Respond to Webhook`;
8. verificar parsing no frontend;
9. validar cenário de erro.

## Webhook não encontrado

1. confirmar workflow ativo;
2. confirmar URL de produção;
3. confirmar path;
4. confirmar `webhookId`;
5. confirmar `WEBHOOK_URL`;
6. confirmar ngrok;
7. reiniciar n8n;
8. testar novamente.

## OCR sem resposta

1. confirmar binário;
2. confirmar MIME;
3. confirmar node OCR;
4. confirmar parser;
5. confirmar caminhos de baixa confiança;
6. confirmar erro;
7. confirmar resposta final;
8. confirmar timeout.

## Arquivo não roteado

1. capturar payload;
2. verificar extensão;
3. verificar MIME;
4. verificar campo binário;
5. verificar Switch;
6. verificar fallback;
7. testar todos os formatos.

## Erro Supabase

1. identificar cliente usado;
2. verificar variável;
3. verificar RLS;
4. verificar sessão;
5. verificar schema;
6. verificar campo;
7. verificar log sanitizado;
8. testar query mínima.

## Erro Google Drive

1. verificar credential ID;
2. verificar escopo;
3. verificar token;
4. verificar pasta;
5. verificar permissão;
6. verificar redirect URI;
7. verificar node;
8. não recriar credencial sem prova.

---

# 15. Dependências e impacto

Antes de alterar qualquer item, identificar dependentes.

Exemplos:

| Componente alterado | Dependentes que devem ser testados |
|---|---|
| Contrato de resposta | Frontend, API e workflows |
| MIME/roteamento | Upload, OCR e conciliação |
| Tabela `agentes_config` | API e `/admin/agentes` |
| Webhook master | Chat, upload e agentes |
| Credencial Google | Drive, Calendar e agentes relacionados |
| RLS | Frontend, APIs e administração |
| Buffer | Chat, ordem de mensagens e tempo de resposta |
| Matrícula | Conciliação, comprovantes e histórico |

Não encerrar uma correção sem testar os dependentes diretos.

---

# 16. Inventário obrigatório antes de modificar

O agente deve produzir um mapa real contendo:

- diretórios principais;
- páginas;
- APIs;
- componentes de chat;
- módulos de upload;
- clientes Supabase;
- migrations;
- workflows n8n;
- scripts Docker;
- variáveis de ambiente referenciadas;
- webhooks;
- integrações Google;
- testes existentes;
- documentação ainda válida.

O mapa deve distinguir:

- encontrado no repositório;
- configurado fora do repositório;
- inferido;
- não localizado.

Não afirmar que um componente inexiste sem busca suficiente.

---

# 17. Arquivos e áreas que exigem cautela

Não modificar automaticamente:

- `.env`;
- `.env.local`;
- credenciais exportadas;
- banco do n8n;
- volumes Docker;
- migrations aplicadas;
- arquivos de produção;
- callbacks OAuth;
- configuração do ngrok;
- secrets do Vercel;
- secrets do Supabase;
- IDs de workflows;
- IDs de credenciais;
- URLs públicas.

Quando um ajuste for necessário, registrar exatamente:

- valor anterior sanitizado;
- motivo;
- impacto;
- validação;
- reversão.

---

# 18. Critérios de estabilidade arquitetural

A arquitetura será considerada validada quando:

- frontend envia corretamente;
- API valida e encaminha;
- Master Router identifica o tipo;
- agente correto processa;
- dados são persistidos no destino correto;
- arquivo pesado vai ao Google Drive quando aplicável;
- Supabase recebe dados e metadados;
- resposta retorna ao frontend;
- erros retornam de forma controlada;
- webhooks funcionam após restart;
- credenciais existentes permanecem preservadas;
- nenhuma URL pública funcional foi substituída;
- permissões por cargo continuam funcionando;
- não existe regressão crítica conhecida.

---

# 19. Saída obrigatória

Ao concluir a leitura e o inventário, gerar a tabela:

| Camada | Componente real encontrado | Entrada | Saída | Dependências | Status | Evidência |
|---|---|---|---|---|---|---|

Status permitidos:

- funcional;
- parcial;
- quebrado;
- não localizado;
- não testável no ambiente;
- bloqueado.

Também registrar divergências:

| ID | Documento diz | Implementação real | Impacto | Decisão adotada |
|---|---|---|---|---|

Nenhuma divergência deve ser corrigida apenas para fazer o código coincidir com este documento.
A prioridade é preservar e estabilizar a implementação real, desde que ela respeite as regras críticas do projeto.
