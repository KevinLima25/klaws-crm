
# 05_REFERENCIA_TECNICA

## Objetivo

Este documento reúne as decisões técnicas já adotadas no projeto KLAWS CRM para evitar retrabalho durante a RC-001.

---

# Arquitetura

Fluxo principal:

Frontend
↓
API Next.js
↓
n8n
↓
Agentes
↓
Supabase / Google Drive
↓
Resposta ao Frontend

---

# Componentes principais

## Frontend

Responsável por:

- autenticação;
- chat;
- upload;
- dashboard;
- configuração de agentes;
- consumo das APIs.

Não alterar a arquitetura do frontend sem necessidade.

---

## Next.js

Responsável por:

- APIs internas;
- autenticação;
- integração com n8n;
- validações.

Manter compatibilidade entre frontend e backend.

---

## n8n

Responsável por:

- orquestração;
- OCR;
- conciliação;
- integrações;
- automações.

Todo workflow alterado deve ser validado após a modificação.

---

## Supabase

Utilizado para:

- dados estruturados;
- configurações;
- histórico;
- metadados.

Evitar alterações estruturais durante a RC-001.

---

## Google Drive

Responsável pelo armazenamento de arquivos grandes.

Validar:

- upload;
- leitura;
- permissões;
- links.

---

# Fluxos críticos

## Chat

Frontend → API → n8n → resposta

## OCR

Upload → OCR → interpretação → resposta

## Conciliação

Planilha → processamento → comparação → resultado

## Configuração de agentes

Frontend → API → Supabase → atualização

---

# Regras obrigatórias

- preservar credenciais existentes;
- preservar IDs de credenciais;
- preservar URLs públicas;
- preservar webhooks;
- preservar OAuth configurado;
- não substituir configurações funcionais sem evidência.

---

# Variáveis de ambiente

Confirmar:

- existência;
- consistência;
- ausência de valores hardcoded.

Nunca expor segredos.

---

# Banco de Dados

Antes de qualquer alteração:

- verificar impacto;
- validar consultas;
- confirmar RLS;
- evitar migrações destrutivas.

---

# Webhooks

Confirmar:

- ativos;
- respondendo;
- sem dependência indevida de localhost;
- funcionando após reinício.

---

# Logs

Registrar apenas informações úteis.

Nunca registrar:

- tokens;
- senhas;
- chaves;
- credenciais.

---

# Desempenho

Verificar:

- tempo de resposta;
- consultas lentas;
- loops;
- chamadas duplicadas;
- uploads desnecessários.

---

# Segurança

Confirmar:

- autenticação funcionando;
- autorização por cargo;
- proteção de APIs;
- tratamento de erros;
- ausência de segredos no repositório.

---

# Decisões de projeto

Durante esta RC:

- não criar novas funcionalidades;
- não alterar arquitetura;
- não trocar bibliotecas sem necessidade;
- priorizar estabilidade;
- aplicar a menor correção segura.

---

# Critério de encerramento

A referência técnica será considerada atendida quando:

- todos os componentes principais forem validados;
- integrações estiverem funcionando;
- nenhuma decisão arquitetural tiver sido alterada sem justificativa;
- todas as restrições deste documento tiverem sido respeitadas.
