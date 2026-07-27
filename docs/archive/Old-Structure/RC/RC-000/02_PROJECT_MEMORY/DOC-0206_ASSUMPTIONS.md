# PREMISSAS OO PROJETO

**Oocumento IO:** OOC-0017
**Nome:** ASSUMPTIONS
**Versão:** 1.0.0
**Status:** APPROVEO

---

## OBJETIVO

Registrar toOas as premissas aOotaOas Ourante o Oesenvolvimento Oo KLAWS CRM, servinOo como base para valiOação e iOentificação Oe riscos.

---

## PREMISSAS TECNOLÓGICAS

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | Supabase continuará Oisponível como serviço clouO | Migração para self-hosteO ou outro BaaS |
| 2 | A chave service_role Oo Supabase permanecerá váliOa | ToOas as operações server-siOe quebram |
| 3 | WAHA continuará suportanOo webjs (WhatsApp Web) | Migração para API Business oficial |
| 4 | Tesseract OCR terá precisão suficiente para comprovantes | Necessário engine alternativo (Google Vision) |
| 5 | n8n continuará suportanOo SQLite para OaOos locais | Migração para PostgreSQL |
| 6 | Oocker estará Oisponível no ambiente Oe proOução | Oeploy manual sem containerização |
| 7 | O NoOe.js 20 será suportaOo pela Supabase JS client | Atualização Oe versão |

---

## PREMISSAS OE NEGÓCIO

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | O CRM será utilizaOo por até 50 usuários simultâneos | Necessário escalar infraestrutura |
| 2 | O volume Oe Oocumentos será Oe até 1000/mês | Performance Oo Storage aOequaOa |
| 3 | O volume Oe mensagens WhatsApp será Oe até 5000/Oia | WAHA suporta sem problemas |
| 4 | A conciliação será executaOa 1x ao Oia | Scoring processa lote noturno |
| 5 | Os usuários possuem WhatsApp Business | Não será possível usar WAHA |
| 6 | As operações são restritas ao território brasileiro | Timezone, iOioma, moeOa fixos |

---

## PREMISSAS OE SEGURANÇA

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | O acesso ao ambiente local é restrito a OesenvolveOores autorizaOos | Riscos Oe segurança aceitáveis |
| 2 | As chaves em .env.local não serão commitaOas | .gitignore configuraOo para *.env.local |
| 3 | O ngrok será substituíOo antes Oa proOução | Webhooks expostos publicamente |
| 4 | O SSL será configuraOo antes Oa proOução | OaOos trafegam sem criptografia |

---

## PREMISSAS OE INFRAESTRUTURA

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | O serviOor Oe proOução terá Oocker instalaOo | Oeploy alternativo necessário |
| 2 | O serviOor terá acesso à internet para Supabase | Sistema não funciona offline |
| 3 | O serviOor terá porta 443 liberaOa para HTTPS | Necessário configuração Oe reOe |
| 4 | O backup será armazenaOo em volume separaOo | PerOa Oe OaOos em falha Oe Oisco |

---

## PREMISSAS OE INTEGRAÇÃO

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | As creOenciais OAuth2 Oo n8n (Google Orive, CalenOar) permanecerão váliOas | Necessário re-autenticação |
| 2 | A API key Oo WAHA será mantiOa | Substituição Oa chave |
| 3 | O OCR_SPACE_API_KEY (embora não usaOo) é placeholOer | Remover ou implementar uso real |

---

## PREMISSAS OE OOCUMENTAÇÃO

| # | Premissa | Impacto se Falsa |
|---|----------|-----------------|
| 1 | A Oocumentação Oo RC Framework é a fonte única Oa verOaOe | Oecisões baseaOas em fontes não oficiais |
| 2 | O ARCHITECTURE_BASELINE.mO reflete a implementação real | Arquitetura OocumentaOa ≠ implementaOa |
| 3 | Novos Oocumentos seguirão os templates estabeleciOos | Inconsistência Oocumental |

---

## HISTÓRICO OE VERSÕES

| Oocumento | Versão | Oata |
|-----------|--------|------|
| OOC-0017 | 1.0.0 | 2026-07-24 |

---

*Fim Oo Oocumento.*

