-- DIAGNOSE PARCIAL: migrations 00006-00016

-- 1. TABELAS 00006-00009
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('conciliacoes','conciliacao_logs');

-- 2. TABELAS 00010 (communication_*)
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('communication_departments','communication_channels','communication_contacts','communication_conversations','communication_messages','communication_queues','communication_queue_entries','communication_assignments','communication_events');

-- 3. TABELAS 00011 (customer_*)
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('customers','customer_enrollments','customer_dependents','customer_contacts','customer_addresses','customer_documents','customer_notes','customer_status_history','customer_integration_references');

-- 4. TABELAS 00012 (employee_*)
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('employees','employee_auth_links','roles','permissions','role_permissions','departments','units','employee_assignments','employee_sessions','employee_audit_events');

-- 5. TABELAS 00013 (document_*)
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('document_folders','documents','document_versions','document_links','document_tags','document_tag_links','document_processing','document_audit_events','document_shares');

-- 6. TABELAS 00014 (appointment_*)
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('appointment_types','availability_rules','appointments','appointment_events');

-- 7. TABELAS 00015-00016
SELECT table_name FROM information_schema.tables
WHERE table_schema='public' AND table_name IN ('payment_receipts','bank_transactions','reconciliation_runs','reconciliation_matches','metric_definitions','metric_snapshots','ranking_snapshots');

-- 8. RLS STATUS
SELECT relname, relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND c.relname IN ('conciliacoes','conciliacao_logs','communication_departments','communication_channels','communication_contacts','communication_conversations','communication_messages','communication_queues','communication_queue_entries','communication_assignments','communication_events','customers','customer_enrollments','customer_dependents','customer_contacts','customer_addresses','customer_documents','customer_notes','customer_status_history','customer_integration_references','employees','employee_auth_links','roles','permissions','role_permissions','departments','units','employee_assignments','employee_sessions','employee_audit_events','document_folders','documents','document_versions','document_links','document_tags','document_tag_links','document_processing','document_audit_events','document_shares','appointment_types','availability_rules','appointments','appointment_events','payment_receipts','bank_transactions','reconciliation_runs','reconciliation_matches','metric_definitions','metric_snapshots','ranking_snapshots');

-- 9. TYPES (ENUMS)
SELECT t.typname FROM pg_type t JOIN pg_enum e ON t.oid=e.enumtypid WHERE t.typname IN ('communication_conversation_status','communication_conversation_mode','communication_message_direction','communication_sender_type','communication_message_type','communication_delivery_status','communication_queue_entry_status','customer_status','enrollment_status','dependent_status','customer_contact_type','customer_address_type','customer_document_status','employee_status','employee_access_status','document_status','document_processing_status','document_processing_type','document_link_type','document_share_type','appointment_status') GROUP BY t.typname ORDER BY t.typname;

-- 10. FUNCTIONS
SELECT proname AS fn FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('get_conciliacao_status_counts','communication_has_cargo','communication_queue_position','communication_assign_conversation','prevent_enrollment_number_update','change_customer_status','prevent_employee_enrollment_update','disable_employee_access','prevent_document_deleted_version') ORDER BY p.proname;

-- 11. TRIGGERS
SELECT trigger_name, event_object_table FROM information_schema.triggers WHERE event_object_schema='public' AND trigger_name IN ('trg_prevent_enrollment_number_update','trg_prevent_employee_enrollment_update','trg_prevent_document_deleted_version') ORDER BY trigger_name;

-- 12. POLICIES EXISTENTES (todas as tabelas-alvo)
SELECT schemaname, tablename, policyname, cmd, qual, with_check FROM pg_policies WHERE schemaname='public' AND tablename IN ('conciliacoes','conciliacao_logs','communication_departments','communication_channels','communication_contacts','communication_conversations','communication_messages','communication_queues','communication_queue_entries','communication_assignments','communication_events','customers','customer_enrollments','customer_dependents','customer_contacts','customer_addresses','customer_documents','customer_notes','customer_status_history','customer_integration_references','employees','employee_auth_links','roles','permissions','role_permissions','departments','units','employee_assignments','employee_sessions','employee_audit_events','document_folders','documents','document_versions','document_links','document_tags','document_tag_links','document_processing','document_audit_events','document_shares','appointment_types','availability_rules','appointments','appointment_events','payment_receipts','bank_transactions','reconciliation_runs','reconciliation_matches','metric_definitions','metric_snapshots','ranking_snapshots') ORDER BY tablename, policyname;
