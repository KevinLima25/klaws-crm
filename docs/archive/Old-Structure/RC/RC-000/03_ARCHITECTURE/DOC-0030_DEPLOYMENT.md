# ARQUITETURA DE DEPLOYMENT

**Documento ID:** DOC-0209
**Nome:** DEPLOYMENT_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura de deployment do KLAWS CRM, incluindo topologia de rede, configuração de containers, volumes, healthchecks e procedimentos.

---

## TOPOLOGIA ATUAL (HOMOLOGAÇÃO)

```mermaid
graph TB
    subgraph "Host Docker"
        subgraph "klaws_infra (bridge network)"
            CRM[CRM<br/>node:20-alpine<br/>:3000 → :3001]
            N8N[n8n<br/>n8nio/n8n<br/>:5678]
            OCR[OCR Service<br/>alpine:3.24 + tesseract<br/>:3002]
            WAHA[WAHA<br/>devlikeapro/waha<br/>:3000]
        end

        subgraph "Volumes"
            V1[./n8n/data → /home/node/.n8n]
            V2[./n8n/n8n-files → /home/node/.n8n-files]
            V3[./n8n/files → /files]
            V4[./waha/sessions → /app/.sessions]
            V5[./waha/media → /app/.media]
            V6[../crm → /app<br/>(bind mount código)]
        end
    end

    subgraph "Cloud"
        SUPABASE[Supabase Cloud<br/>PostgreSQL + Auth + Storage]
        NGROK[ngrok<br/>https://...ngrok-free.dev]
    end

    subgraph "Externo"
        BROWSER[Browser]
        WHATSAPP[WhatsApp]
    end

    N8N -.->|webhook URL| NGROK
    BROWSER --> CRM
    WHATSAPP --> WAHA
    CRM --> SUPABASE
    N8N --> SUPABASE
    N8N --> OCR
    N8N --> WAHA
    WAHA -->|webhook| N8N
    NGROK --> N8N
```

---

## CONFIGURAÇÃO DE REDE

### Rede Docker
```yaml
networks:
  klaws_infra:
    name: klaws_infra
    driver: bridge
```

### Resolução de Nomes (Interna)
| Nome | Resolve para |
|------|-------------|
| n8n | 172.x.x.x (container n8n) |
| ocr-service | 172.x.x.x (container ocr-service) |
| waha | 172.x.x.x (container waha) |
| crm | 172.x.x.x (container crm) |
| host.docker.internal | IP do host Docker |

---

## HEALTHCHECKS

| Serviço | Comando | Intervalo | Timeout | Start |
|---------|---------|-----------|---------|-------|
| CRM | `wget -q -O- http://localhost:3000/login` | 30s | 10s | 30s |
| n8n | `wget -q -O- http://localhost:5678/healthz` | 30s | 10s | 40s |
| OCR | `wget -q -O- http://localhost:3002/health` | 30s | 10s | 10s |
| WAHA | `wget -q -O- --header=x-api-key:... http://localhost:3000/health` | 30s | 10s | 40s |

---

## VOLUMES E PERSISTÊNCIA

### Volumes nomeados (bind mounts)
| Host Path | Container Path | Serviço | Conteúdo |
|-----------|---------------|---------|----------|
| `./n8n/data` | `/home/node/.n8n` | n8n | SQLite DB, config, credenciais |
| `./n8n/n8n-files` | `/home/node/.n8n-files` | n8n | Uploads gerenciados |
| `./n8n/files` | `/files` | n8n | Diretório compartilhado |
| `./waha/sessions` | `/app/.sessions` | WAHA | Sessão Chrome |
| `./waha/media` | `/app/.media` | WAHA | Mídias WhatsApp |
| `../crm` | `/app` | CRM | Código fonte (live reload) |

### Volumes anônimos
| Mount | Serviço | Função |
|-------|---------|--------|
| `/app/node_modules` | CRM | Evita shadow do host |
| `/app/.next` | CRM | Evita shadow do build |

---

## PORTAS EXPOSTAS

| Serviço | Porta Interna | Porta Hospedeira | Protocolo |
|---------|--------------|-----------------|-----------|
| CRM | 3000 | 3001 | HTTP |
| n8n | 5678 | 5678 | HTTP |
| OCR | 3002 | 3002 | HTTP |
| WAHA | 3000 | 3000 | HTTP |

---

## BACKUP

### Scripts Disponíveis
| Script | Função |
|--------|--------|
| `scripts/backup_database.ps1` | Backup do banco Supabase |
| `scripts/backup_n8n_data.ps1` | Backup do n8n SQLite |
| `scripts/backup_all.ps1` | Backup completo (banco + n8n + configs) |
| `scripts/setup_scheduled_backup.ps1` | Configura backup agendado |
| `scripts/restore_database.ps1` | Restaura banco Supabase |

### O que precisa ser incluído no backup
- Banco de dados Supabase (via API ou pg_dump)
- n8n SQLite (`infrastructure/n8n/data/database.sqlite`)
- n8n config (`infrastructure/n8n/data/config`)
- WAHA sessions (`infrastructure/waha/sessions/`)
- Variáveis de ambiente (.env, .env.local)

---

## REQUISITOS DE PRODUÇÃO (PENDENTES)

Para o deployment em produção (RC-004), os seguintes itens são necessários:

| Item | Situação | Prioridade |
|------|----------|------------|
| Ambiente de produção (servidor dedicado) | ❌ Pendente | CRITICAL |
| Docker Compose de produção | ❌ Pendente | HIGH |
| Domínio configurado | ❌ Pendente | HIGH |
| Certificado SSL | ❌ Pendente | HIGH |
| Variáveis de ambiente de produção | ❌ Pendente | HIGH |
| Reverse proxy (nginx/Caddy) | ❌ Pendente | HIGH |
| Monitoramento (Prometheus/Grafana) | ❌ Pendente | HIGH |
| Alertas configurados | ❌ Pendente | HIGH |
| Rollback documentado e testado | ❌ Pendente | HIGH |
| CI/CD configurado | ❌ Pendente | MEDIUM |
| Backup automatizado validado | ❌ Pendente | MEDIUM |

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 4, 24)
- GO_LIVE_REPORT.md — Checklist de produção
- docker-compose.yml — Configuração atual

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



