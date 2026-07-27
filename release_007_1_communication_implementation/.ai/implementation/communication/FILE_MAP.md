# Communication Implementation File Map

## Banco

- `supabase/migrations/202607230001_communication_core.sql`

## Backend

- `src/modules/communication/types/index.ts`
- `src/modules/communication/schemas/index.ts`
- `src/modules/communication/domain/state-machine.ts`
- `src/modules/communication/application/contracts.ts`
- `src/modules/communication/infrastructure/supabase-repository.ts`
- `src/modules/communication/api/http.ts`

## API Routes

- `src/app/api/v1/internal/communication/inbound/route.ts`
- `src/app/api/v1/communication/conversations/[id]/assign/route.ts`
- `src/app/api/v1/communication/conversations/[id]/messages/route.ts`
- `src/app/api/v1/communication/conversations/[id]/transfer/route.ts`
- `src/app/api/v1/communication/conversations/[id]/close/route.ts`

## Frontend

- `src/app/(app)/communication/page.tsx`
- `src/components/communication/*`
- `src/lib/communication/client.ts`

## n8n

- `n8n/workflows/communication/*.json`

## Testes

- `tests/communication/unit/*`
- `tests/communication/integration/*`
- `tests/communication/e2e/*`
