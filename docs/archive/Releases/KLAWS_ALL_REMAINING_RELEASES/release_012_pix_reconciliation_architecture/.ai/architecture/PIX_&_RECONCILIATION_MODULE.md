# PIX & Reconciliation Module
## Objetivo
Definir ingestão de PIX/TED, OCR, anti-duplicidade, conciliação e revisão humana.
## Entidades
- payment_receipts
- bank_transactions
- reconciliation_runs
- reconciliation_matches
- human_reviews
## Integrações
Supabase, módulos anteriores e provedores externos aplicáveis.
## Segurança
RBAC por cargo, escopo, RLS, auditoria, idempotência e segredos fora de logs.
