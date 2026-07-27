# ADR-005: Docker Compose para Orquestração

**Documento ID:** DOC-0055
**Nome:** ADR_DOCKER
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-005 |
| **Título** | Docker Compose para Orquestração |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de orquestrar múltiplos serviços (CRM, n8n, OCR, WAHA) em um ambiente consistente e reproduzível.

## PROBLEMA

Escolher a ferramenta de orquestração que simplifique o deployment e a gestão dos containers.

## DECISÃO

**Adotar Docker Compose com rede bridge única (klaws_infra).**

## ARQUITETURA

```
klaws_infra (bridge)
├── crm (node:20-alpine)       → :3001
├── n8n (n8nio/n8n)            → :5678
├── ocr-service (alpine+tesseract) → :3002
└── waha (devlikeapro/waha)    → :3000
```

## JUSTIFICATIVA

- Todos os serviços em um único arquivo de configuração
- Rede bridge permite comunicação por nome do serviço
- Volumes bind mount para desenvolvimento (live reload)
- Healthchecks para cada serviço
- restart: unless-stopped para resiliência

## CONSEQUÊNCIAS

- Positivas: Ambiente reproduzível, fácil de iniciar/parar
- Negativas: Portas expostas sem reverse proxy, sem orquestração em cluster

---

## REFERÊNCIAS

- `infrastructure/docker-compose.yml` — Configuração
- ARCHITECTURE_BASELINE.md (Seção 4)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
