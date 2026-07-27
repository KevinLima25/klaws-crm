-- ================================================================
-- DIAGNOSTIC SQL: PostgREST Schema Cache Investigation
-- Execute no SQL Editor do Supabase Dashboard
-- ================================================================

-- 1. CONFIRMACAO: public.metric_definitions existe?
SELECT '1.1' AS step, 'metric_definitions exists' AS check_name,
  EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'metric_definitions'
  ) AS result;

-- 2. TODAS AS TABELAS: existem? com schema, owner, oid, relkind, relrowsecurity, relforcerowsecurity
SELECT '2.1' AS step, c.relname AS table_name,
  n.nspname AS schema_name,
  pg_catalog.pg_get_userbyid(c.relowner) AS owner,
  c.oid::bigint AS oid,
  c.relkind,
  c.relrowsecurity,
  c.relforcerowsecurity,
  c.reltuples::bigint AS estimated_row_count,
  pg_catalog.obj_description(c.oid, 'pg_class') AS table_comment,
  (SELECT d.description FROM pg_catalog.pg_shdescription d
   WHERE d.objoid = c.oid) AS shared_comment
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'v', 'm')
  AND c.relname IN (
    -- working (migrations 00001-00005)
    'importacoes', 'profiles', 'message_buffer', 'comprovantes', 'agentes_config', 'chat_messages',
    -- pre-existing (not in migrations, but visible via PostgREST)
    'adimplencia', 'funcionarios', 'vendas',
    -- non-working (migrations 00006-00016)
    'conciliacoes', 'conciliacao_logs',
    'communication_departments', 'communication_channels', 'communication_contacts',
    'communication_conversations', 'communication_messages', 'communication_queues',
    'communication_queue_entries', 'communication_assignments', 'communication_events',
    'customers', 'customer_enrollments', 'customer_dependents', 'customer_contacts',
    'customer_addresses', 'customer_documents', 'customer_notes', 'customer_status_history',
    'customer_integration_references',
    'employees', 'employee_auth_links', 'roles', 'permissions', 'role_permissions',
    'departments', 'units', 'employee_assignments', 'employee_sessions', 'employee_audit_events',
    'document_folders', 'documents', 'document_versions', 'document_links',
    'document_tags', 'document_tag_links', 'document_processing', 'document_audit_events',
    'document_shares',
    'appointment_types', 'availability_rules', 'appointments', 'appointment_events',
    'payment_receipts', 'bank_transactions', 'reconciliation_runs', 'reconciliation_matches',
    'metric_definitions', 'metric_snapshots', 'ranking_snapshots'
  )
ORDER BY c.relname;

-- 3. TABELAS QUE FALTAM (criadas em migrations mas NAO encontradas no pg_class)
SELECT '3.1' AS step, 'tables missing from pg_class' AS check_name;
WITH expected(name) AS (
  VALUES
    ('conciliacoes'), ('conciliacao_logs'),
    ('communication_departments'), ('communication_channels'), ('communication_contacts'),
    ('communication_conversations'), ('communication_messages'), ('communication_queues'),
    ('communication_queue_entries'), ('communication_assignments'), ('communication_events'),
    ('customers'), ('customer_enrollments'), ('customer_dependents'), ('customer_contacts'),
    ('customer_addresses'), ('customer_documents'), ('customer_notes'), ('customer_status_history'),
    ('customer_integration_references'),
    ('employees'), ('employee_auth_links'), ('roles'), ('permissions'), ('role_permissions'),
    ('departments'), ('units'), ('employee_assignments'), ('employee_sessions'), ('employee_audit_events'),
    ('document_folders'), ('documents'), ('document_versions'), ('document_links'),
    ('document_tags'), ('document_tag_links'), ('document_processing'), ('document_audit_events'),
    ('document_shares'),
    ('appointment_types'), ('availability_rules'), ('appointments'), ('appointment_events'),
    ('payment_receipts'), ('bank_transactions'), ('reconciliation_runs'), ('reconciliation_matches'),
    ('metric_definitions'), ('metric_snapshots'), ('ranking_snapshots')
)
SELECT e.name AS missing_table
FROM expected e
WHERE NOT EXISTS (
  SELECT 1 FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relname = e.name
    AND c.relkind IN ('r', 'v', 'm')
)
ORDER BY e.name;

-- 4. GRANTS: todas as tabelas x todos os roles
SELECT '4.1' AS step, r.rolname AS grantee,
  t.table_name,
  t.privilege_type,
  t.is_grantable
FROM information_schema.role_table_grants t
JOIN pg_roles r ON r.rolname = t.grantee
WHERE t.table_schema = 'public'
  AND r.rolname IN ('anon', 'authenticated', 'service_role', 'postgres', 'supabase_admin', 'authenticator', 'dashboard_user')
  AND t.table_name IN (
    'importacoes', 'profiles', 'message_buffer', 'comprovantes', 'agentes_config', 'chat_messages',
    'adimplencia', 'funcionarios', 'vendas',
    'conciliacoes', 'conciliacao_logs',
    'communication_departments', 'communication_channels', 'communication_contacts',
    'communication_conversations', 'communication_messages', 'communication_queues',
    'communication_queue_entries', 'communication_assignments', 'communication_events',
    'customers', 'customer_enrollments', 'customer_dependents', 'customer_contacts',
    'customer_addresses', 'customer_documents', 'customer_notes', 'customer_status_history',
    'customer_integration_references',
    'employees', 'employee_auth_links', 'roles', 'permissions', 'role_permissions',
    'departments', 'units', 'employee_assignments', 'employee_sessions', 'employee_audit_events',
    'document_folders', 'documents', 'document_versions', 'document_links',
    'document_tags', 'document_tag_links', 'document_processing', 'document_audit_events',
    'document_shares',
    'appointment_types', 'availability_rules', 'appointments', 'appointment_events',
    'payment_receipts', 'bank_transactions', 'reconciliation_runs', 'reconciliation_matches',
    'metric_definitions', 'metric_snapshots', 'ranking_snapshots'
  )
ORDER BY t.table_name, r.rolname, t.privilege_type;

-- 5. ROLES: quem sao os roles relevantes e suas membership
SELECT '5.1' AS step,
  r.rolname,
  r.rolsuper,
  r.rolinherit,
  r.rolcreaterole,
  r.rolcreatedb,
  r.rolcanlogin,
  r.rolreplication,
  r.rolbypassrls,
  r.rolconnlimit,
  ARRAY(
    SELECT m.rolname
    FROM pg_catalog.pg_auth_members rm
    JOIN pg_catalog.pg_roles m ON m.oid = rm.roleid
    WHERE rm.member = r.oid
  ) AS member_of,
  r.rolconfig
FROM pg_catalog.pg_roles r
WHERE r.rolname IN ('anon', 'authenticated', 'service_role', 'postgres', 'supabase_admin', 'authenticator', 'dashboard_user')
ORDER BY r.rolname;

-- 6. POLICIES: todas as tabelas
SELECT '6.1' AS step, p.policyname,
  p.schemaname,
  p.tablename,
  p.permissive,
  p.roles,
  p.cmd,
  p.qual,
  p.with_check
FROM pg_catalog.pg_policies p
WHERE p.schemaname = 'public'
  AND p.tablename IN (
    'importacoes', 'profiles', 'message_buffer', 'comprovantes', 'agentes_config', 'chat_messages',
    'adimplencia', 'funcionarios', 'vendas',
    'conciliacoes', 'conciliacao_logs',
    'communication_departments', 'communication_channels', 'communication_contacts',
    'communication_conversations', 'communication_messages', 'communication_queues',
    'communication_queue_entries', 'communication_assignments', 'communication_events',
    'customers', 'customer_enrollments', 'customer_dependents', 'customer_contacts',
    'customer_addresses', 'customer_documents', 'customer_notes', 'customer_status_history',
    'customer_integration_references',
    'employees', 'employee_auth_links', 'roles', 'permissions', 'role_permissions',
    'departments', 'units', 'employee_assignments', 'employee_sessions', 'employee_audit_events',
    'document_folders', 'documents', 'document_versions', 'document_links',
    'document_tags', 'document_tag_links', 'document_processing', 'document_audit_events',
    'document_shares',
    'appointment_types', 'availability_rules', 'appointments', 'appointment_events',
    'payment_receipts', 'bank_transactions', 'reconciliation_runs', 'reconciliation_matches',
    'metric_definitions', 'metric_snapshots', 'ranking_snapshots'
  )
ORDER BY p.tablename, p.policyname;

-- 7. VISIBILIDADE: a tabela aparece em information_schema.tables, pg_class, pg_tables?
SELECT '7.1' AS step, tbls.table_name,
  EXISTS (SELECT 1 FROM information_schema.tables t WHERE t.table_schema = 'public' AND t.table_name = tbls.table_name AND t.table_type = 'BASE TABLE') AS in_information_schema,
  EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relname = tbls.table_name AND c.relkind = 'r') AS in_pg_class,
  EXISTS (SELECT 1 FROM pg_tables t WHERE t.schemaname = 'public' AND t.tablename = tbls.table_name) AS in_pg_tables
FROM (VALUES
  ('importacoes'), ('message_buffer'), ('metric_definitions')
) AS tbls(table_name);

-- 8. COMPARACAO DIRETA: message_buffer vs metric_definitions
-- 8a. Owner
SELECT '8a' AS step, 'owner comparison' AS check_name,
  c1.relname AS table1, pg_catalog.pg_get_userbyid(c1.relowner) AS owner1,
  c2.relname AS table2, pg_catalog.pg_get_userbyid(c2.relowner) AS owner2,
  CASE WHEN c1.relowner = c2.relowner THEN 'SAME' ELSE 'DIFFERENT' END AS owner_result
FROM pg_class c1, pg_class c2
JOIN pg_namespace n1 ON n1.oid = c1.relnamespace
JOIN pg_namespace n2 ON n2.oid = c2.relnamespace
WHERE n1.nspname = 'public' AND c1.relname = 'message_buffer'
  AND n2.nspname = 'public' AND c2.relname = 'metric_definitions';

-- 8b. relrowsecurity + relforcerowsecurity
SELECT '8b' AS step, 'rls comparison' AS check_name,
  c1.relname AS table1, c1.relrowsecurity AS rls1, c1.relforcerowsecurity AS frs1,
  c2.relname AS table2, c2.relrowsecurity AS rls2, c2.relforcerowsecurity AS frs2,
  CASE WHEN c1.relrowsecurity = c2.relrowsecurity THEN 'SAME' ELSE 'DIFFERENT' END AS rls_result,
  CASE WHEN c1.relforcerowsecurity = c2.relforcerowsecurity THEN 'SAME' ELSE 'DIFFERENT' END AS force_rls_result
FROM pg_class c1, pg_class c2
JOIN pg_namespace n1 ON n1.oid = c1.relnamespace
JOIN pg_namespace n2 ON n2.oid = c2.relnamespace
WHERE n1.nspname = 'public' AND c1.relname = 'message_buffer'
  AND n2.nspname = 'public' AND c2.relname = 'metric_definitions';

-- 8c. relkind
SELECT '8c' AS step, 'relkind comparison' AS check_name,
  c1.relname AS table1, c1.relkind AS kind1,
  c2.relname AS table2, c2.relkind AS kind2,
  CASE WHEN c1.relkind = c2.relkind THEN 'SAME' ELSE 'DIFFERENT' END AS kind_result
FROM pg_class c1, pg_class c2
JOIN pg_namespace n1 ON n1.oid = c1.relnamespace
JOIN pg_namespace n2 ON n2.oid = c2.relnamespace
WHERE n1.nspname = 'public' AND c1.relname = 'message_buffer'
  AND n2.nspname = 'public' AND c2.relname = 'metric_definitions';

-- 8d. relpersistence
SELECT '8d' AS step, 'relpersistence comparison' AS check_name,
  c1.relname AS table1, c1.relpersistence AS persistence1,
  c2.relname AS table2, c2.relpersistence AS persistence2,
  CASE WHEN c1.relpersistence = c2.relpersistence THEN 'SAME' ELSE 'DIFFERENT' END AS persistence_result
FROM pg_class c1, pg_class c2
JOIN pg_namespace n1 ON n1.oid = c1.relnamespace
JOIN pg_namespace n2 ON n2.oid = c2.relnamespace
WHERE n1.nspname = 'public' AND c1.relname = 'message_buffer'
  AND n2.nspname = 'public' AND c2.relname = 'metric_definitions';

-- 8e. Grants comparison
SELECT '8e' AS step, 'grants comparison: message_buffer' AS check_name,
  grantee, table_catalog, privilege_type, is_grantable
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'message_buffer'
ORDER BY grantee, privilege_type;

SELECT '8e' AS step, 'grants comparison: metric_definitions' AS check_name,
  grantee, table_catalog, privilege_type, is_grantable
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'metric_definitions'
ORDER BY grantee, privilege_type;

-- 8f. Row count
SELECT '8f' AS step, 'row count comparison' AS check_name,
  'message_buffer' AS table_name,
  (SELECT COUNT(*) FROM public.message_buffer) AS exact_count,
  (SELECT reltuples::bigint FROM pg_class WHERE relname = 'message_buffer' AND relnamespace = 'public'::regnamespace) AS estimated_count;

SELECT '8f' AS step, 'row count comparison' AS check_name,
  'metric_definitions' AS table_name,
  (SELECT COUNT(*) FROM public.metric_definitions) AS exact_count,
  (SELECT reltuples::bigint FROM pg_class WHERE relname = 'metric_definitions' AND relnamespace = 'public'::regnamespace) AS estimated_count;

-- 8g. Publication membership
SELECT '8g' AS step, 'publication membership' AS check_name,
  c.relname,
  p.pubname,
  p.puballtables,
  p.pubinsert,
  p.pubupdate,
  p.pubdelete,
  p.pubtruncate
FROM pg_publication p
JOIN pg_publication_rel pr ON pr.prpubid = p.oid
JOIN pg_class c ON c.oid = pr.prrelid
WHERE c.relname IN ('message_buffer', 'metric_definitions')
  AND c.relnamespace = 'public'::regnamespace;

-- 8h. Replica identity
SELECT '8h' AS step, 'replica identity comparison' AS check_name,
  c.relname,
  c.relreplident,
  CASE c.relreplident
    WHEN 'd' THEN 'default (primary key)'
    WHEN 'n' THEN 'nothing'
    WHEN 'f' THEN 'full'
    WHEN 'i' THEN 'index'
  END AS replica_identity_desc
FROM pg_class c
WHERE c.relname IN ('message_buffer', 'metric_definitions')
  AND c.relnamespace = 'public'::regnamespace;

-- 8i. All pg_class attributes comparison
SELECT '8i' AS step, 'full pg_class attribute diff' AS check_name,
  a.attname,
  a1.attname IS NOT NULL AS exists_in_message_buffer,
  a2.attname IS NOT NULL AS exists_in_metric_definitions,
  a1.atttypid::regtype AS mb_type,
  a2.atttypid::regtype AS md_type,
  CASE WHEN a1.attnotnull = a2.attnotnull OR (a1.attname IS NULL OR a2.attname IS NULL) THEN NULL
       ELSE CASE WHEN a1.attnotnull THEN 'mb_mandatory' ELSE 'md_mandatory' END
  END AS not_null_diff,
  CASE WHEN a1.atthasdef = a2.atthasdef OR (a1.attname IS NULL OR a2.attname IS NULL) THEN NULL
       ELSE CASE WHEN a1.atthasdef THEN 'mb_has_default' ELSE 'md_has_default' END
  END AS default_diff
FROM (
  SELECT attname FROM pg_attribute WHERE attrelid = 'public.message_buffer'::regclass AND attnum > 0
) a1
FULL JOIN (
  SELECT attname FROM pg_attribute WHERE attrelid = 'public.metric_definitions'::regclass AND attnum > 0
) a2 USING (attname)
LEFT JOIN pg_attribute a ON a.attrelid = COALESCE(
  'public.message_buffer'::regclass,
  'public.metric_definitions'::regclass
) AND a.attname = COALESCE(a1.attname, a2.attname)
ORDER BY a.attnum;

-- 9. INFORMATION_SCHEMA.TABLES: quais tabelas aparecem para o usuario atual
SELECT '9.1' AS step, table_name, table_type, self_referencing_column_name,
  user_defined_type_catalog, user_defined_type_schema, user_defined_type_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'importacoes', 'profiles', 'message_buffer', 'comprovantes', 'agentes_config', 'chat_messages',
    'adimplencia', 'funcionarios', 'vendas',
    'conciliacoes', 'conciliacao_logs',
    'customers', 'employees', 'documents', 'document_folders', 'appointment_types',
    'availability_rules', 'appointments', 'payment_receipts', 'bank_transactions',
    'reconciliation_runs', 'reconciliation_matches', 'metric_definitions',
    'metric_snapshots', 'ranking_snapshots'
  )
ORDER BY table_name;

-- 10. PG_CLASS: reloptions (WITH options)
SELECT '10.1' AS step, c.relname,
  c.reloptions,
  c.relhasrules,
  c.relhastriggers,
  c.relispartition,
  c.relisshared
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('message_buffer', 'metric_definitions', 'importacoes', 'conciliacoes', 'customers');

-- 11. DEFAULT PRIVILEGES: quem tem default privileges no schema public
SELECT '11.1' AS step,
  pg_catalog.pg_get_userbyid(d.defaclrole) AS role_name,
  d.defaclnamespace::regnamespace AS schema_name,
  d.defaclobjtype,
  d.defaclacl
FROM pg_catalog.pg_default_acl d
WHERE d.defaclnamespace = 'public'::regnamespace;

-- 12. CURRENT_USER and search_path (context in which queries run)
SELECT '12.1' AS step, current_user AS current_user,
  current_schema AS current_schema,
  current_setting('search_path') AS search_path;

-- 13. PG_TABLES view
SELECT '13.1' AS step, tablename, schemaname, tableowner, tablespace, hasindexes, hasrules, hastriggers, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('message_buffer', 'metric_definitions', 'importacoes', 'conciliacoes', 'customers')
ORDER BY tablename;
