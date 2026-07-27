# POLÍTICA DE HOTFIX E ROLLBACK

**Documento ID:** DOC-0163
**Nome:** HOTFIX_ROLLBACK_POLICY
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir a política para hotfixes (correções emergenciais) e rollback no KLAWS CRM.

---

## HOTFIX

### Quando Utilizar
- Incidente crítico em produção (sistema inoperante, perda de dados, violação de segurança)
- Bug que afeta todos os usuários
- Falha em integração crítica (Supabase, n8n, WAHA)

### Fluxo de Hotfix

```
1. Incidente detectado → classificado como CRITICAL
2. Correção implementada (SEM aprovação prévia)
3. Testes básicos executados
4. Deploy imediato
5. Documentação da correção (até 24h)
6. Revisão retrospectiva (até 48h)
   ├── Aprovada → mantido
   └── Rejeitada → rollback
```

### Responsabilidades
| Papel | Atribuição |
|-------|-----------|
| Implementador | Executar correção |
| Homologador | Validar correção (pós-fato) |
| Arquiteto | Revisar impacto arquitetural |
| Go Live Manager | Decidir manutenção ou rollback |

---

## ROLLBACK

### Procedimento de Rollback

#### 1. Banco de Dados
```bash
# Restaurar backup do banco (se necessário)
./scripts/restore_database.ps1

# Reverter migration (se migration foi aplicada)
# NOTA: Migrações são imutáveis — criar migration de reversão
```

#### 2. Código
```bash
# Reverter para versão anterior no Git
git revert HEAD
git push

# Restart do container CRM
docker compose restart crm
```

#### 3. n8n
```bash
# Restaurar database.sqlite do backup
cp infrastructure/n8n/data/database.sqlite.bak infrastructure/n8n/data/database.sqlite
docker compose restart n8n
```

#### 4. WAHA
```bash
# Restaurar sessão do backup (se disponível)
docker compose restart waha
```

### Quando Executar Rollback
- Hotfix aprovado como inadequado na revisão
- Correção introduz regressão mais grave que o problema original
- Atualização de dependência quebra compatibilidade
- Migration aplicada causa perda de dados

### Registro de Rollback
```markdown
## ROLLBACK - [Data]

**Motivo:** ...
**Impacto:** ...
**Ações executadas:** ...
**Resultado:** ...
**Responsável:** ...
```

---

## PREVENÇÃO DE HOTFIXES

| Medida | Descrição |
|--------|-----------|
| Testes automatizados | Pipeline de testes antes de merge |
| Homologação completa | UAT antes de produção |
| Piloto controlado | Testes com usuários selecionados |
| Monitoramento | Detecção precoce de anomalias |
| Backup | Backup diário para recuperação |

---

## REFERÊNCIAS

- DOC-0004_CHANGE_CONTROL.md — Emergency fix process
- DOC-0017_RELEASE_POLICY.md
- scripts/ — Backup e restore scripts

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
