-- ===============================================
-- KLAWS CRM — Migration 00018
-- Aplicar no Supabase SQL Editor (dashboard)
-- ===============================================
-- Como aplicar:
-- 1. Acessar https://app.supabase.com/project/wbmljquydsatacqerlzv
-- 2. Ir para SQL Editor
-- 3. Colar e executar o conteudo abaixo
-- 4. Verificar: SELECT * FROM information_schema.routines 
--    WHERE routine_name LIKE 'communication_%' ORDER BY routine_name;
-- ===============================================

\include '../../crm/supabase/migrations/00018_communication_rpc_missing.sql'
