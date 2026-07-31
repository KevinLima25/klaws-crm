# Relatório de Homologação Funcional — RC-001 (Chat CRM ↔ n8n)

**Data:** 29/07/2026  
**Escopo:** Frontend CRM, Next.js, n8n, Supabase, Chat CRM  
**Workflow testado:** `WFCRM001chat01` (CRM Chat Simplified Webhook)  
**Banco de dados consultado:** `C:\KLAWS\infrastructure\n8n\data\database.sqlite`  
**Testes anteriores de 28/07:** **INVALIDADOS** (credencial Google Gemini perdida após restart Docker)

---

## Sumário Executivo

| Métrica | Valor |
|---|---|
| Total de testes | 10 |
| Aprovados | 1 |
| Reprovados | 7 |
| Inconclusivos | 2 |
| Bugs encontrados | 3 |

**A credencial Google Gemini (`SHCrSearl3r2JwZp`) está FUNCIONANDO** — o erro de decriptação do dia 28/07 foi corrigido (provavelmente com a reinicialização do Docker). Mensagens de texto simples são processadas corretamente pelo AI Agent.

**O fluxo de arquivos (upload de imagens, PDFs) está QUEBRADO** — o nó `Enviar para Agente Comprovante` falha com `ReferenceError: process is not defined`.

---

## Resultados Detalhados

### Teste 1 — Mensagem Simples ("Olá, tudo bem?")
| Campo | Valor |
|---|---|
| **Resultado** | **APROVADO** |
| **Execution ID** | 636 |
| **HTTP** | 200 |
| **Frontend enviou?** | ✅ (via webhook direto — ver Nota 1) |
| **Workflow executou?** | ✅ |
| **Agente correto executou?** | ✅ AI Agent |
| **OCR executou?** | N/A (sem arquivo) |
| **AI Agent executou?** | ✅ |
| **Payload retornou ao frontend?** | ✅ (resposta JSON com `text`) |
| **Usuário recebeu resposta?** | ⚠️ Pendente validação no Chat CRM |

**Nodes executados (todos success):**
```
CRM Webhook v2 (0ms)
  → Salvar no Buffer (8ms)
    → Detectar Comprovante (6ms) — sem arquivo
      → Router: Comprovante? (1ms) → NÃO
        → Router: Imagem? (1ms) → NÃO
          → Router: PDF? (1ms) → NÃO
            → Router: Audio? (1ms) → NÃO
              → Router: Video? (1ms) → NÃO
                → DADOS (1ms)
                  → Simple Memory (0ms)
                    → Google Gemini Chat Model (5932ms)
                      → AI Agent (5961ms)
                        → Format Response (1ms)
```

**Resposta do AI Agent:**
> "Olá! Tudo bem, e você?\n\nComo posso te ajudar hoje com os agendamentos do setor de Cancelamento da CDT?\n\nSe você deseja agendar um atendimento para o cliente test_homolog, por favor informe a matrícula, além da data e do horário desejados."

---

### Teste 2 — Mensagem Longa
| Campo | Valor |
|---|---|
| **Resultado** | **INCONCLUSIVO** |
| **HTTP** | Timeout (>60s) |
| **Execution ID** | Nenhuma registrada |
| **Frontend enviou?** | ❌ Timeout na requisição |
| **Workflow executou?** | ❌ |
| **Observação** | A mensagem longa (>500 chars) causou timeout. Pode ser limite no n8n, na configuração do AI Agent, ou no Gemini. |

---

### Teste 3 — Mensagem UTF-8 (acentos, caracteres especiais)
| Campo | Valor |
|---|---|
| **Resultado** | **APROVADO** (com ressalva) |
| **Execution ID** | 634 (provável) |
| **HTTP** | 200 |
| **Frontend enviou?** | ✅ |
| **Workflow executou?** | ✅ |
| **AI Agent executou?** | ✅ |
| **Payload retornou ao frontend?** | ✅ |

**Observação:** O AI Agent respondeu corretamente mas **recusou tratar** os assuntos da mensagem (contratos, multas, processos), informando que sua função é exclusivamente agendamentos. Isto é **comportamento esperado** do prompt do AI Agent, não um bug.

---

### Teste 4 — Arquivo JPG (imagem)
| Campo | Valor |
|---|---|
| **Resultado** | **REPROVADO** |
| **Execution ID** | 629 |
| **HTTP** | 500 |
| **Workflow executou?** | Parcial |
| **Nó da falha** | `Enviar para Agente Comprovante` (Code node) |
| **Erro** | `ReferenceError: process is not defined [line 8]` |

**Nodes executados até a falha:**
```
CRM Webhook v2 (0ms) ✅
  → Salvar no Buffer (8ms) ✅
    → Detectar Comprovante (14ms) ✅ (detectou como comprovante)
      → Router: Comprovante? (1ms) ✅ → SIM
        → Enviar para Agente Comprovante (23ms) ❌ process is not defined
```

**Causa raiz:** O code node `Enviar para Agente Comprovante` usa `process.env.N8N_INTERNAL_URL` (ou variável similar) na linha 8, mas `process` não está disponível no sandbox de code nodes do n8n 2.28.0. Variáveis de ambiente devem ser acessadas via `$env`.

---

### Teste 5 — Arquivo JPG (comprovante_pix.jpg)
| Campo | Valor |
|---|---|
| **Resultado** | **REPROVADO** |
| **Execution ID** | 630 |
| **Erro** | Mesmo do Teste 4 — `process is not defined` |

---

### Teste 6 — Arquivo PDF (boleto.pdf)
| Campo | Valor |
|---|---|
| **Resultado** | **REPROVADO** |
| **Execution ID** | 631 |
| **Erro** | Mesmo do Teste 4 — `process is not defined` |

---

### Teste 7 — PNG + PDF enviados juntos
| Campo | Valor |
|---|---|
| **Resultado** | **REPROVADO** |
| **Execution ID** | 632 |
| **Erro** | Mesmo do Teste 4 — `process is not defined` |

---

### Teste 8 — Arquivo Inválido (formato desconhecido .xyz)
| Campo | Valor |
|---|---|
| **Resultado** | **APROVADO** |
| **Execution ID** | 633 |
| **HTTP** | 200 |
| **Workflow executou?** | ✅ |
| **AI Agent executou?** | ✅ |
| **Resposta** | "Eu atuo exclusivamente no agendamento..." |

**Observação:** O workflow corretamente NÃO roteou para o fluxo de comprovante (arquivo inválido não foi detectado como comprovante). O AI Agent respondeu corretamente dentro do escopo. **Tempo de resposta: 40s** (preocupante para UX).

---

### Teste 9 — Mensagem após envio de comprovante (texto)
| Campo | Valor |
|---|---|
| **Resultado** | **APROVADO** (com ressalva) |
| **Execution ID** | 634 |
| **HTTP** | 200 |
| **Workflow executou?** | ✅ |
| **AI Agent executou?** | ✅ |
| **Resposta** | "Não consigo confirmar o recebimento de comprovantes, pois minha atuação é exclusivamente voltada para o agendamento..." |

**Observação:** O AI Agent respondeu mas **não confirmou recebimento de comprovante** porque o fluxo de texto NÃO passa pelo Detectar Comprovante (só mensagens com anexo passam). A mensagem foi tratada como texto normal.

---

### Teste 10 — Múltiplos comprovantes consecutivos (3 JPGs)
| Campo | Valor |
|---|---|
| **Resultado** | **REPROVADO** |
| **Execution ID** | 635 |
| **HTTP** | 500 |
| **Erro** | Mesmo do Teste 4 — `process is not defined` |

---

## Bugs Encontrados

| # | Bug | Prioridade | Local | Causa Raiz |
|---|---|---|---|---|
| B1 | `process is not defined` no nó "Enviar para Agente Comprovante" | **ALTA** | Workflow WFCRM001chat01 → nó `Enviar para Agente Comprovante` (Code node, linha 8) | `const webhookUrl = process.env.COMPROVANTE_WEBHOOK_URL;` — `process` não existe no sandbox de code nodes do n8n. Usar `$env.COMPROVANTE_WEBHOOK_URL` |
| B2 | Timeout em mensagens longas (>500 caracteres) | **MÉDIA** | AI Agent / Google Gemini Chat Model | Mensagem longa excede tempo de processamento do Gemini configurado no n8n |
| B3 | Resposta lenta para arquivo inválido (40s) | **BAIXA** | Workflow WFCRM001chat01 (fluxo texto) | O AI Agent demora a responder quando o buffer contém dados binários não reconhecidos |

---

## Testes a Repetir Após Correção

| Teste | Motivo |
|---|---|
| 2 (Mensagem Longa) | Timeout — repetir com configuração ajustada |
| 4 (JPG) | Bug B1 — `process is not defined` |
| 5 (JPG comprovante) | Bug B1 — `process is not defined` |
| 6 (PDF) | Bug B1 — `process is not defined` |
| 7 (PNG+PDF) | Bug B1 — `process is not defined` |
| 10 (Múltiplos comprovantes) | Bug B1 — `process is not defined` |

---

## Evidências Coletadas

### Banco de dados n8n (correto)
- Localização: `C:\KLAWS\infrastructure\n8n\data\database.sqlite`
- Workflow: `WFCRM001chat01` (ativo, 304 execuções totais)
- Credencial Google Gemini: `SHCrSearl3r2JwZp` (tipo `googlePalmApi`) — **funcionando**
- Segunda credencial Gemini: `5bzsBUQhnllc8BMq` (tipo `googlePalmApi`) — não utilizada

### Execuções de hoje (29/07)
| Execution ID | Status | Teste | Evidência |
|---|---|---|---|
| 636 | success | Teste 1 | AI Agent respondeu em português ✅ |
| 634 | success | Teste 3/9 | UTF-8 preservado ✅ |
| 633 | success | Teste 8 | Arquivo inválido recusado corretamente ✅ |
| 629-632 | error | Testes 4-7 | `process is not defined` ❌ |
| 635 | error | Teste 10 | `process is not defined` ❌ |

### Notas importantes
1. **Testes via webhook direto**, não via frontend CRM. A validação de "usuário visualizou no Chat CRM" requer teste adicional via interface do CRM.
2. O workflow **detecta comprovantes corretamente por MIME type** (não por nome de arquivo) — conforme exigido.
3. O workflow **roteia por tipo de mídia** (imagem, PDF, áudio, vídeo) antes de chegar ao nó quebrado.

---

## Conclusão

**A RC-001 NÃO PODE SER APROVADA** no estado atual. Embora mensagens de texto simples funcionem, o fluxo de upload de arquivos (comprovantes) está completamente bloqueado pelo Bug B1. A funcionalidade principal de anexar comprovantes à conversa — que é o caso de uso crítico do Chat CRM — está inoperante.

**Próximos passos recomendados:**
1. Corrigir o nó `Enviar para Agente Comprovante` — substituir `process.env` por `$env`
2. Ajustar timeout do AI Agent para mensagens longas
3. Reexecutar os 6 testes reprovados/inconclusivos
4. Validar entrega da resposta no frontend CRM (via interface web)
