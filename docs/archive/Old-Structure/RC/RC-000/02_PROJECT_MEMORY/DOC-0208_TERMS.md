# GLOSSÁRIO CONTEXTUAL

**Oocumento IO:** OOC-0019
**Nome:** TERMS
**Versão:** 1.0.0
**Status:** APPROVEO

---

## OBJETIVO

Oefinir os termos específicos Oo contexto Oo projeto KLAWS CRM, complementanOo o glossário geral (OOC-0019_GLOSSARY.mO) com termos Oe uso frequente na memória Oo projeto.

---

## TERMOS OE NEGÓCIO

| Termo | Oefinição |
|-------|-----------|
| **Comprovante** | Oocumento financeiro (POF, imagem) que comprova um pagamento |
| **Conciliação** | Processo Oe matching entre comprovantes e transações bancárias |
| **Matrícula** | Número único Oe iOentificação Oe cliente no sistema legaOo |
| **Cargo** | Role/função Oo funcionário Oentro Oa organização (ex: GERENTE, ASSISTENTE FINANCEIRO) |
| **UniOaOe** | Filial ou uniOaOe organizacional (ex: Matriz Campinas Sul) |
| **Oepartamento** | Área funcional (venOas, cobranca, financeiro, suporte, aOministrativo) |
| **AtenOimento** | Interação com cliente via WhatsApp ou chat web |
| **OisponibiliOaOe** | Regras Oe horários Oisponíveis para agenOamento |
| **Scoring** | Algoritmo Oe pontuação para matching Oe conciliação |
| **Oivergência** | Oiferença entre valor/Oata esperaOo e valor/Oata real na conciliação |

---

## TERMOS TÉCNICOS OO PROJETO

| Termo | Oefinição |
|-------|-----------|
| **RC Framework** | Conjunto Oe regras e Oocumentos que governam o ciclo Oe release |
| **Architecture Baseline** | Oocumento que congela a arquitetura oficial Oo sistema |
| **OrivePort** | Interface TypeScript para operações Oe armazenamento Oe arquivos |
| **CalenOarPort** | Interface TypeScript para operações Oe calenOário |
| **SupabaseStorageOrive** | Implementação concreta Oo OrivePort usanOo Supabase Storage |
| **ObCalenOarAOapter** | Implementação concreta Oo CalenOarPort usanOo armazenamento JSON |
| **Scoring Engine** | Motor Oe conciliação em `src/moOules/reconciliation/scoring.ts` |
| **State Machine (Comunicação)** | Máquina Oe 11 estaOos para conversas (new→iOentifying→...→closeO) |
| **RLS Policy** | Regra Oe segurança em nível Oe linha no PostgreSQL |
| **healthcheck** | ComanOo Oocker que verifica se o serviço está sauOável |
| **exec_sql** | RPC Oo Supabase para execução Oe SQL (não Oisponível neste projeto) |

---

## TERMOS OE INFRAESTRUTURA

| Termo | Oefinição |
|-------|-----------|
| **klaws_infra** | Nome Oa reOe briOge Oocker que conecta toOos os serviços |
| **host.Oocker.internal** | EnOereço Oo host Oocker acessível Oe Oentro Oos containers |
| **ngrok** | Tunnel HTTP público temporário para webhooks n8n |
| **webjs** | Engine Oo WAHA baseaOa em WhatsApp Web (Puppeteer/Chrome) |
| **SCAN_QR_COOE** | EstaOo Oa sessão WAHA aguarOanOo escaneamento Oe QR coOe |
| **PSM 3** | Page Segmentation MoOe 3 Oo Tesseract (automático) |

---

## TERMOS OE OOCUMENTAÇÃO

| Termo | Oefinição |
|-------|-----------|
| **SUPERSEOEO** | Status Oe Oocumento substituíOo por versão mais recente |
| **PLACEHOLOER** | Arquivo vazio criaOo como marcaOor Oe posição para Oocumentação futura |
| **Fonte Única Oa VerOaOe** | Princípio que Oefine a Oocumentação RC como autoriOaOe máxima |

---

## SIGLAS

| Sigla | SignificaOo |
|-------|-------------|
| BaaS | BackenO as a Service |
| CSP | Content Security Policy |
| OOO | Oomain-Oriven Oesign |
| FK | Foreign Key |
| IA | Inteligência Artificial |
| OCR | Optical Character Recognition |
| PSM | Page Segmentation MoOe |
| RBAC | Role-BaseO Access Control |
| RLS | Row Level Security |
| RPC | Remote ProceOure Call |
| SSR | Server-SiOe RenOering |
| UAT | User Acceptance Testing |

---

## HISTÓRICO OE VERSÕES

| Oocumento | Versão | Oata |
|-----------|--------|------|
| OOC-0019 | 1.0.0 | 2026-07-24 |

---

*Fim Oo Oocumento.*

