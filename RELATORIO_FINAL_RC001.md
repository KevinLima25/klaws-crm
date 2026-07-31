# RELATÓRIO FINAL — Correção do Chat CRM (WFCRM001chat01) + OCR de PDFs (WFCRM001comp01)

**Data:** 31/07/2026
**Escopo:** Nó n8n `WFCRM001chat01` (CRM Chat – Simplified Webhook) + frontend (Next.js) + nó `EXECUTAR OCR` do `WFCRM001comp01` (Agente_Comprovante) + contrato API Route → ReceiptCard (`usuario`/`cargo` em `files[]`)
**Contexto:** RC-001 (comprovantes com OCR, nome do atendente e toasts)

---

## 1. Objetivo

Garantir que o nome do usuário/atendente (`body.name`) e o cargo (`body.cargo`) fluam do webhook do n8n até o frontend, e que comprovantes enviados por imagem/PDF sejam processados por OCR com resposta estruturada (`receipt_ocr`) para o frontend exibir card e toasts com título + descrição. Inclui a correção do OCR de PDFs no `WFCRM001comp01` (roteamento PDF → pdftotext).

---

## 2. Problemas encontrados

### 2.1 Nome e cargo não fluíam (n8n)
No nó **DADOS** do workflow, o campo `NAME` estava configurado como `={{ $json.body.user_id }}` em vez de `={{ $json.body.name }}`. Resultado: o nome exibido era o ID do usuário. O campo `CARGO` simplesmente não existia no nó.

### 2.2 Webhook 404 — workflow não estava de fato ativo
Mesmo com `active=1` na tabela `workflow_entity`, o n8n (versão 2.x) exige a coluna `activeVersionId` preenchida para registrar o webhook. Como `activeVersionId` estava `null`:
- Log: `The requested webhook "POST crm-chat" is not registered.`
- O workflow nunca registrava a rota na tabela `webhook_entity`.

### 2.3 Importações anteriores não surtiram efeito no banco ativo
O banco de verdade vive dentro do container em `/home/node/.n8n/database.sqlite`. Importações via CLI sem `HOME=/home/node` gravavam em um banco aninhado e vazio (`/home/node/.n8n/.n8n/database.sqlite`), por isso as 4 edições anteriores "não pegaram" no banco ativo.

### 2.4 Resposta não continha os campos `usuario`/`cargo`
O nó **Format Response** não devolvia `usuario`/`cargo` na resposta, e a tipagem do frontend (`Message.files`) não declarava esses campos, gerando erro de TypeScript.

### 2.5 OCR de PDFs falhava no Agente_Comprovante (WFCRM001comp01)
O nó **EXECUTAR OCR** do `WFCRM001comp01` (banco ativo) sempre postava o binário em `http://ocr-service:3002/ocr` (tesseract), que não lê PDFs. Ao enviar `boleto.pdf` / `SP599006012.pdf` / `SP599010670.pdf`:
- Erro no OCR: `Error in pixReadStream: Pdf reading is not supported`.
- Resposta: `ocr_status:"erro"`, `ocr_texto:""`, `ocr_engine:"nenhum"` → fluxo caía em "conferência manual".
- O serviço interno `ocr-service:3002` **já possuía** o endpoint `/pdf-text` (pdftotext `-layout`), que extrai o texto de PDFs corretamente — só não era usado.
- Os 3 PDFs de teste são idênticos (SHA256 `E56B6A76...6DE5`, 6.024 bytes); todos falhavam.

### 2.6 Contrato API Route → ReceiptCard: `usuario`/`cargo` não chegavam ao card
A API Route (`crm/src/app/api/webhook/crm-chat/route.ts`) reconstruía `files[]` ao traduzir a resposta do n8n para `receipt_ocr`, mas **não copiava `usuario`/`cargo` para cada item de `files[]`** — esses campos só eram devolvidos no nível raiz da resposta. O `ReceiptCard` consome exclusivamente `files[].usuario` (a fonte única obrigatória), então o campo nunca era renderizado, mesmo com `usuario`/`cargo` presentes no topo:
- Teste real via `POST http://localhost:3001/api/webhook/crm-chat` (multipart, `comprovante_pix.jpg` + `name="Kevin Lima"` + `cargo="ASSISTENTE FINANCEIRO"`): resposta trazia `"usuario":"Kevin Lima","cargo":"ASSISTENTE FINANCEIRO"` **no nível raiz**, mas `files[0]` sem esses campos.
- Agravantes: (a) o dev server do container `crm` servia chunk compilado stale (`.next/dev/server/chunks/`, de 30/07 20:21) — o file watcher (turbopack) não detectava mudanças via bind mount e `touch` não forçava recompilação; (b) o frontend não repassava `cargo` ao `ReceiptCard`, que nem declarava o campo `cargo?` na interface `ReceiptFile`.

---

## 3. Alterações realizadas

### 3.1 Workflow n8n — `WFCRM001chat01` (arquivo de referência: `n8n/workflows/communication/WFCRM001chat01.json`)

| Nó | Antes | Depois |
|---|---|---|
| **DADOS** | `NAME = {{ $json.body.user_id }}`; sem CARGO | `NAME = {{ $json.body.name }}`; adicionado campo `CARGO = {{ $json.body.cargo || "" }}` (e nova entrada `NEW_CARGO`) |
| **Salvar no Buffer** | JS analisava `_file_name`/`_file_type` | JS simplificado que repassa `json` + `binary` de todos os itens |
| **Detectar Comprovante** | Detectava comprovante por palavras-chave no nome do arquivo | Detecta por **MIME type** real do binário (`image/jpeg`, `image/png`, `image/jpg`, `application/pdf`) e anota `arquivos`, `tem_pdf_comprovante`, `total_arquivos` |
| **Enviar para Agente Comprovante** | Enviava apenas `user_id`, `message`, base64 do 1º arquivo; URL via env `COMPROVANTE_WEBHOOK_URL` | Envia `user_id`, **`name`**, **`cargo`**, `message` e base64 de **todos** os arquivos para `http://host.docker.internal:5678/webhook/comprovante`; agrega resultados; timeout 60s |
| **Extrair Texto PDF** (novo) | — | Envia PDFs (e imagens) ao serviço OCR interno (`ocr-service:3002/pdf-text` e `/ocr`) para extração de texto |
| **Normalizar Resposta OCR** (novo) | — | Concatena textos de sucesso, extrai `ocr_texto` do 1º sucesso, e devolve `{ user_id, name, cargo, success, type: "comprovante", text, ocr_texto, resultados, arquivos_processados }` |
| **Router: PDF Comprovante?** (novo) | — | Roteia PDFs para `Extrair Texto PDF`; demais para `Enviar para Agente Comprovante` |
| **Router: Comprovante?** | rota false → Router: Imagem? | rota **true** → Enviar para Agente Comprovante; false → Router: Imagem? |
| **Format Response** | `text` vinha de `$json.output \|\| $json.text`; sem `usuario`/`cargo`/`user_id` | `text` tenta `$json.text`, `$json.ocr_texto`, `$json.output`; adicionados campos `usuario`, `cargo` e `user_id` na resposta |

Conexões novas: `Enviar para Agente Comprovante → Normalizar Resposta OCR → Format Response` e `Router: PDF Comprovante? → (true) Extrair Texto PDF → Normalizar Resposta OCR`.

### 3.2 Frontend Next.js (`crm/`)
| Arquivo | Alteração |
|---|---|
| `crm/src/components/chat-interface-v2.tsx` | Tipo `Message.files[]` recebeu os campos opcionais `usuario?` e `cargo?` (o `ReceiptCard` já renderizava `Atendente: <usuario>`). Correção de erro de typecheck. |

> Arquivos do frontend já corrigidos anteriormente e que compõem o fluxo validado: `crm/src/app/api/webhook/crm-chat/route.ts` (traduz resposta do n8n em `receipt_ocr`), `crm/src/components/ui/toast.tsx`, `use-toast.tsx`, `toast-provider.tsx` e `crm/src/components/chat/ReceiptCard.tsx`.

### 3.3 Publicação no banco ativo do n8n
O JSON corrigido foi importado e publicado no banco **dentro do container**:
- Import: `n8n import:workflow --input=/home/node/.n8n/workflows/WFCRM001chat01_fixed.json --projectId=Pj0oqUZq7EOFtBZt` (com `HOME=/home/node`)
- Publicação: `n8n publish:workflow --id=WFCRM001chat01` (define o `activeVersionId`)
- Ativação: `UPDATE workflow_entity SET active=1` + `docker compose restart n8n`

### 3.4 Correção do OCR de PDFs — `WFCRM001comp01` (banco ativo)

O nó **EXECUTAR OCR** do `WFCRM001comp01` foi exportado do banco ativo, alterado e reimportado (o repo `WFCRM001comp01_ai.json` não é autoridade — a estrutura de nós do banco ativo difere da do repo).

| Aspecto | Antes | Depois |
|---|---|---|
| Detecção | Sempre tratava como imagem | `isPdf = mime inclui "pdf" \|\| nome do arquivo inclui ".pdf"` |
| Endpoint | `POST http://ocr-service:3002/ocr` | PDF → `POST /pdf-text` com `{ base64Pdf: dataUri }`; imagem → `POST /ocr` com `{ base64Image: dataUri }` |
| `ocr_engine` | `tesseract` | `pdf-extractor` (PDF) / `tesseract` (imagem) |
| Demais saídas | — | Inalterado (binário `ocr_resultado` `.txt`, metadados `ocr_status`/`ocr_texto`/`ocr_erro`) |

Publicação no banco ativo (mesmo projeto `Pj0oqUZq7EOFtBZt`):
- Import: `n8n import:workflow --input=/home/node/.n8n/workflows/WFCRM001comp01_fixed.json --projectId=Pj0oqUZq7EOFtBZt` — **o JSON precisou do campo `id`** (`WFCRM001comp01`), senão erro `SQLITE_CONSTRAINT: NOT NULL constraint failed: workflow_entity.id`.
- Publicação: `n8n publish:workflow --id=WFCRM001comp01`
- Ativação: `UPDATE workflow_entity SET active=1` + `docker compose restart n8n`
- Estado final: `active=1`, `activeVersionId=c23a89f9-b23c-4d1d-9843-95c74622c458`

### 3.5 Correção do contrato API Route → ReceiptCard (`files[]` com `usuario`/`cargo`)

Correção cirúrgica, sem alterar n8n, OCR, Format Response, classificação Chat×OCR, estados, toast, Docker/rede/ngrok/OAuth/credenciais, sem criar nova estrutura de `files` e sem reintroduzir parsing no frontend.

| Arquivo | Alteração |
|---|---|
| `crm/src/app/api/webhook/crm-chat/route.ts` | `files[]` agora carrega **fonte única** com `usuario`/`cargo` em cada item: `files:[{ arquivo, tipo, tamanho, valor, data, recebedor, usuario, cargo, valido, texto }]`; `usuario`/`cargo` removidos do nível raiz (sem dupla fonte de dados) |
| `crm/src/components/chat/ReceiptCard.tsx` | Interface `ReceiptFile` recebeu `cargo?`; renderiza `Atendente: {file.usuario}` e `Cargo: {file.cargo}` |
| `crm/src/components/chat-interface-v2.tsx` | Repassa `cargo: f.cargo` do `files[]` da mensagem ao `ReceiptCard` |
| Container `crm` | Reiniciado (`docker restart crm`) para forçar recompilação do dev server (a edição via bind mount + `touch` não recompilava o chunk stale) |

---

## 4. Testes realizados

### 4.1 Teste de mensagem simples (sem arquivo)
```
POST http://localhost:5678/webhook/crm-chat
{ "user_id": "U123", "name": "Kevin Lima", "cargo": "Desenvolvedor", "message": "oi" }
```
**Resultado:** `{"text": "Olá! Seja bem-vindo ao setor de Cancelamento do Cartão de Todos. ..."}` — agente de IA respondeu normalmente. ✅

### 4.2 Teste de comprovante via multipart (formato idêntico ao frontend)
```
POST http://localhost:5678/webhook/crm-chat  (multipart/form-data)
user_id=U123, name="Kevin Lima", cargo="Desenvolvedor", message="Comprovante", source=web_crm
files=<test.jpg> (image/jpeg)
```
**Resultado:**
```json
{
  "success": false,
  "type": "receipt_ocr",
  "status": "error",
  "text": "Comprovante(s) recebido(s), mas algumas informações precisam de conferência manual.\n\nArquivo: test.jpg\n\nPor favor, verifique manualmente.",
  "usuario": "Kevin Lima",
  "cargo": "Desenvolvedor",
  "user_id": "U123",
  ...
}
```
- O fluxo de OCR foi acionado, o arquivo foi roteado para o caminho de comprovante. ✅
- `usuario` = "Kevin Lima" (prova que `body.name` flui até a resposta). ✅
- `cargo` = "Desenvolvedor" (prova que `body.cargo` flui). ✅
- O OCR vazio é esperado: `test.jpg` é um arquivo sintético de 2 KB (não é comprovante real). O caminho de "conferência manual" foi o comportamento correto para OCR sem dados.

### 4.3 Verificação de ativação / registro de webhook
- Log do n8n: `n8n.audit.workflow.activated` para `WFCRM001chat01` com `activeVersionId: 9328f371-...`, `activationMode: "init"`.
- Tabela `webhook_entity`: rota `crm-chat` / `POST` / nó "CRM Webhook v2" registrada.

### 4.4 Verificação no banco ativo (estado final)
```
workflow_entity:
  id: WFCRM001chat01
  name: CRM Chat (Simplified Webhook)
  active: 1
  activeVersionId: 9328f371-4d0d-4398-a2ef-20b55ade460b
  updatedAt: 2026-07-31 12:48:27

  id: WFCRM001comp01
  name: Agente_Comprovante
  active: 1
  activeVersionId: c23a89f9-b23c-4d1d-9843-95c74622c458
```
- Log do n8n: `n8n.audit.workflow.activated` para `WFCRM001comp01` com `activeVersionId: c23a89f9-...`, `activationMode: "init"`.

### 4.5 Frontend
```
npm run typecheck  → OK (sem erros)
npm run test       → 11 arquivos / 108 testes passando
npm run lint       → apenas 5 erros PRÉ-EXISTENTES de `no-explicit-any` em arquivos não tocados por esta alteração
```

### 4.6 OCR de PDFs via webhook do chat (após correção do `WFCRM001comp01`)
```
POST http://localhost:5678/webhook/crm-chat  (multipart/form-data, formato idêntico ao frontend)
user_id=U123, name="Kevin Lima", cargo="Desenvolvedor", message="Comprovante", source=web_crm
files=<arquivo> (mime real do arquivo)
```
Arquivos de teste reais em `tests/comprovantes/` — **todos** `status:"success"`, `valido:true`, `usuario:"Kevin Lima"`:

| Arquivo | Resultado |
|---|---|
| `boleto.pdf` | valor R$ 33,40 · data 03/02/2026 · texto completo do Pix (ID/transação, código de autenticação) |
| `SP599006012.pdf` | idem (arquivo idêntico ao `boleto.pdf`) |
| `SP599010670.pdf` | idem |
| `comprovante_pix.jpg` | valor R$ 33,40 · data 03/02/2026 |
| `SP599001490.jpg` | valor R$ 61,80 · data 03/02/2026 |
| `SP599005547.png` | valor R$ 33,40 |
| `SP599005700.jpg` | valor R$ 33,40 · data 03/02/2026 |

Exemplo de resposta para `boleto.pdf` (antes falhava):
```json
{
  "success": true,
  "type": "receipt_ocr",
  "status": "success",
  "text": "Comprovante(s) recebido(s) e analisado(s) com sucesso.\n\nArquivo: boleto.pdf\nValor identificado: R$ 33,40\nData: 03/02/2026\nRecebedor: Dados do recebedor",
  "ocr_texto": "Comprovante do Pix\n 03/02/2026 - 10:28:05\n... Valor pago R$ 33,40 ... E9040088820260203132755035390809 ...",
  "usuario": "Kevin Lima",
  "cargo": "Desenvolvedor",
  "user_id": "U123"
}
```

### 4.7 Contrato API Route → ReceiptCard (após correção do `files[]`)
```
POST http://localhost:3001/api/webhook/crm-chat  (multipart/form-data, formato idêntico ao frontend)
user_id=U123, name="Kevin Lima", cargo="ASSISTENTE FINANCEIRO", message="Comprovante", source=web_crm
files=<comprovante_pix.jpg> (image/jpeg)
```
**Resultado:**
```json
{
  "type": "receipt_ocr",
  "status": "success",
  "text": "Comprovante(s) recebido(s) e analisado(s) com sucesso.\n\nArquivo: comprovante_pix.jpg\nValor identificado: R$ 33,40\nData: 03/02/2026\nRecebedor: Recebedor\nA leitura foi concluída...",
  "files": [{
    "arquivo": "comprovante_pix.jpg",
    "tipo": "image/jpeg",
    "tamanho": 68952,
    "valor": "R$ 33,40",
    "data": "03/02/2026",
    "recebedor": "Recebedor",
    "usuario": "Kevin Lima",
    "cargo": "ASSISTENTE FINANCEIRO",
    "valido": true,
    "texto": "..."
  }]
}
```
- `files[0].usuario` e `files[0].cargo` presentes — fonte única em `files[]`, sem duplicação no topo. ✅

### 4.8 Validação visual no navegador (Playwright e2e)
Teste `crm/tests/communication/e2e/receipt-card-contract.spec.ts`: login (`uat-admin@klaws.com.br` / `UatKl@ws2026`) → `/crm/chat` → anexar `comprovante_pix.jpg` → enviar → conferir que o ReceiptCard exibe `Atendente:` e `Cargo:`.
```
npx playwright test tests/communication/e2e/receipt-card-contract.spec.ts  → 1 passed
```
- Prova end-to-end (n8n → API Route → frontend → messages → ReceiptCard) de que `Atendente:`/`Cargo:` são renderizados a partir de `files[]`. ✅
- Ajuste de robustez: selectors passaram a usar `.last()` para mirar o card mais recente — como o histórico de conversas persiste no Supabase, os cards anteriores acumulam e o `getByText(/Atendente:/)` sem `.last()` violava o strict mode do Playwright (resolvia para N elementos).

### 4.9 Escopo de toasts OCR (Playwright e2e) — evidência do RC-001 HOTFIX
Teste `crm/tests/communication/e2e/ocr-toast-scope.spec.ts`: com **4 casos** no mesmo navegador/conversa compartilhada (serial, `retries: 2`), confirma que os toasts de OCR ("Comprovante recebido", "Analisando comprovante...", "Comprovante processado com sucesso", etc.) **só** aparecem com upload de arquivo.
```
npx playwright test tests/communication/e2e/ocr-toast-scope.spec.ts --reporter=line --workers=1
```
| Caso | Comportamento esperado | Resultado |
|---|---|---|
| 1. Texto curto "oi" | 0 toasts de OCR | ✅ |
| 2. Texto longo (pergunta de atendimento) | 0 toasts de OCR | ✅ |
| 3. Upload JPG (`comprovante_pix.jpg`) | toasts de OCR + card OCR (`COMPROVANTE PROCESSADO COM SUCESSO`, `Atendente:`, `Cargo:`) | ✅ |
| 4. Upload PDF (`boleto.pdf`) | mesmo comportamento do JPG | ✅ |

**Resultado final (rodada combinada):** `5 passed (45.3s)` — os 4 casos deste spec + o `receipt-card-contract` rodados em sequência (`--workers=1`), sem retries necessários.

**Evidência de DOM:** o capture verifica o toast real no DOM vivo via `[data-radix-collection-item]` (elemento único dos toasts Radix; a região persistente "Notifications (F8)" **não** carrega esse atributo — confirmado por debug dedicado). O toast renderiza no DOM normal com texto `Comprovante recebidoIniciando análise...` → `Analisando comprovante...OCR em andamento`. A asserção de upload usa `waitForFunction` (polling ativo ~16ms, determinístico) em paralelo com a espera do card OCR — isso elimina a flakiness que existia quando a asserção dependia só do observer passivo de mutação (os toasts são substituídos rápido, `TOAST_LIMIT=1`, e o observer perdia a janela).

---

## 5. Como concluí que está tudo correto

1. **Comparação JSON × banco ativo:** scripts de verificação (`verify_live_db.js`, `query_cmp.js`) confirmaram que o código fixo estava de fato no `database.sqlite` ativo — `body.name` e `body.cargo` presentes no nó DADOS, nó `Normalizar Resposta OCR` com `receipt_ocr`/`statusFinal`, `Format Response` em modo `code` retornando `receipt_ocr`.
2. **Ativação real:** o log de auditoria do n8n (`n8nEventLog.log`) mostrou o evento `n8n.audit.workflow.activated` com o `activeVersionId` correto após o restart — ou seja, o n8n carregou e ativou a versão correta.
3. **Registro do webhook:** consulta em `webhook_entity` mostrou a rota `crm-chat` registrada — a causa raiz do 404 anterior desapareceu.
4. **Testes HTTP reais:** (a) mensagem simples respondeu com o texto do agente; (b) multipart com imagem respondeu `type: "receipt_ocr"` trazendo `usuario`/`cargo` corretos — prova end-to-end de que nome e cargo chegam até a resposta.
5. **Gate de qualidade do frontend:** `typecheck` e 108 testes passando; o único erro de tipo que existia (campos `usuario`/`cargo` no tipo `Message.files`) foi corrigido e validado.
6. **OCR de PDFs:** após o fix, testes reais com os 3 PDFs (idênticos) e as 4 imagens via multipart retornaram `status:"success"` com valor, data e texto extraído corretamente — prova end-to-end de que o roteamento PDF→`/pdf-text` funciona no banco ativo.
7. **Contrato API Route → ReceiptCard:** a API Route passou a devolver `usuario`/`cargo` dentro de cada item de `files[]` (fonte única, sem duplicação no topo), o `ReceiptCard` declara e renderiza `cargo?` (`Atendente:`/`Cargo:`), e o teste e2e no navegador confirmou a renderização de ponta a ponta. `typecheck` limpo, 108 testes vitest passando, lint sem novos erros nos arquivos alterados e **5/5 e2e Playwright verdes** (escopo de toasts + contrato do card).

---

## 6. Observações / pendências

- **RC-001 HOTFIX (toasts de OCR):** o frontend foi ajustado para disparar os toasts de OCR **somente** em upload de arquivo (`if (filesToSend.length > 0)`), nunca para mensagens de texto. Evidência completa em §4.9: rodada final **5/5 e2e verdes** (4 casos OCR + contrato do card) + 108 testes vitest + typecheck limpo. Nenhuma alteração em ReceiptCard/API/n8n/OCR/PDF/Router/estados/Layout/CSS/ToastProvider/useToast/contrato/Docker/Supabase — escopo do hotfix preservado.
- **Artefatos de debug removidos:** `debug-toast.spec.ts` (temporário usado para provar o DOM dos toasts e a corrida de atributo) foi excluído após a validação; restam apenas os specs oficiais `ocr-toast-scope.spec.ts` e `receipt-card-contract.spec.ts`.
- **OCR de PDFs validado:** com a correção do nó `EXECUTAR OCR` do `WFCRM001comp01`, PDFs agora são roteados para `ocr-service:3002/pdf-text` (pdftotext) e imagens continuam em `/ocr` (tesseract). Os 7 arquivos de teste reais (4 imagens + 3 PDFs) passaram de ponta a ponta via webhook do chat.
- **Scripts temporários de diagnóstico** (`query_*.js`, `check_*.py`, `verify_*.js`, etc.) foram removidos do container e do host após a validação.
- O workflow ativo está com `executionOrder: v1`, `binaryMode: separate` e **sem** `errorWorkflow` (foi removido no JSON corrigido — o `errorWorkflow` antigo apontava para um ID inexistente).
- **Nota de estrutura:** o repo `n8n/workflows/communication/WFCRM001comp01_ai.json` tem estrutura de nós diferente da versão ativa no banco (repo tem PREPARAR OCR/OCR.space/Tesseract OCR/GEMINI; banco ativo tem EXECUTAR OCR/SALVAR OCR .TXT). O banco ativo é a autoridade; o fix foi aplicado nele.
- **Pendência opcional:** o workflow `WFCRM001ocr01` (Agente Comprovante – OCR) ainda não foi revisado para tratamento de PDFs, se aplicável ao seu uso.
- **Teste e2e legado `communication-flow.spec.ts`:** já falhava antes desta alteração — usa selectors/credenciais desatualizados (`getByLabel("Password")`, `admin@klaws.com.br`/`admin123`), enquanto a UI usa `Senha`/`Entrar` e o usuário válido é `uat-admin@klaws.com.br`. Não foi alterado por estar fora do escopo da correção do contrato.
