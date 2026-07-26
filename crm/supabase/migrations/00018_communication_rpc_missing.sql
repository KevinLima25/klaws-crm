-- Migration 00018: Add missing communication RPC functions
-- These functions are called by the communication module but were never created

-- 1. communication_receive_inbound
create or replace function public.communication_receive_inbound(
  p_event_id text,
  p_channel_code text,
  p_external_contact_id text,
  p_phone text,
  p_display_name text,
  p_provider_message_id text,
  p_message_type text,
  p_body_text text,
  p_provider_payload jsonb,
  p_received_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_channel_id uuid;
  v_contact_id uuid;
  v_conversation_id uuid;
  v_message_id uuid;
  v_queue_id uuid;
  v_queue_position int;
  v_result jsonb;
begin
  -- Get or create channel
  select id into v_channel_id from public.communication_channels where code = p_channel_code;
  if not found then
    insert into public.communication_channels (code, name, provider, is_active)
    values (p_channel_code, p_channel_code, 'waha', true)
    returning id into v_channel_id;
  end if;

  -- Get or create contact
  select id into v_contact_id
  from public.communication_contacts
  where channel_id = v_channel_id and external_contact_id = p_external_contact_id;
  if not found then
    insert into public.communication_contacts (channel_id, external_contact_id, phone_e164, display_name)
    values (v_channel_id, p_external_contact_id, p_phone, p_display_name)
    returning id into v_contact_id;
  end if;

  -- Get or create conversation
  select id into v_conversation_id
  from public.communication_conversations
  where contact_id = v_contact_id and status <> 'closed'
  order by created_at desc limit 1;
  if not found then
    insert into public.communication_conversations (contact_id, status, mode, last_message_at)
    values (v_contact_id, 'new', 'ai_triage', p_received_at)
    returning id into v_conversation_id;
  end if;

  -- Update conversation
  update public.communication_conversations
  set last_message_at = p_received_at, updated_at = now()
  where id = v_conversation_id;

  -- Insert message
  insert into public.communication_messages (
    conversation_id, channel_id, provider_message_id, direction,
    sender_type, message_type, body_text, provider_payload, received_at, created_at
  ) values (
    v_conversation_id, v_channel_id, p_provider_message_id, 'inbound',
    'customer', p_message_type, p_body_text, p_provider_payload, p_received_at, now()
  ) returning id into v_message_id;

  -- Auto-queue if conversation is new
  if not exists (
    select 1 from public.communication_queue_entries
    where conversation_id = v_conversation_id and status in ('waiting','called','assigned')
  ) then
    select id into v_queue_id from public.communication_queues limit 1;
    insert into public.communication_queue_entries (queue_id, conversation_id, status)
    values (v_queue_id, v_conversation_id, 'waiting');
  end if;

  -- Get queue position
  select public.communication_queue_position(v_conversation_id) into v_queue_position;

  -- Build result
  select jsonb_build_object(
    'id', v_conversation_id,
    'status', 'new',
    'mode', 'ai_triage',
    'last_message_at', p_received_at,
    'queue_position', v_queue_position,
    'assigned_employee_id', null
  ) into v_result;

  return v_result;
end;
$$;

-- 2. communication_transfer_conversation
create or replace function public.communication_transfer_conversation(
  p_conversation_id uuid,
  p_actor_employee_id uuid,
  p_destination_queue_id uuid,
  p_reason text,
  p_event_key text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.communication_events where event_key = p_event_key) then
    return;
  end if;

  perform 1 from public.communication_conversations where id = p_conversation_id for update;

  -- Close current assignment
  update public.communication_assignments
  set ended_at = now(), end_reason = 'transferred'
  where conversation_id = p_conversation_id and ended_at is null;

  -- Add to destination queue
  insert into public.communication_queue_entries (queue_id, conversation_id, status)
  values (p_destination_queue_id, p_conversation_id, 'waiting');

  -- Update conversation
  update public.communication_conversations
  set status = 'queued', mode = 'queued', updated_at = now()
  where id = p_conversation_id;

  -- Log event
  insert into public.communication_events (event_key, event_type, conversation_id, actor_type, actor_id, payload)
  values (p_event_key, 'conversation.transferred', p_conversation_id, 'employee', p_actor_employee_id,
    jsonb_build_object('reason', p_reason, 'destination_queue_id', p_destination_queue_id));
end;
$$;

-- 3. communication_close_conversation
create or replace function public.communication_close_conversation(
  p_conversation_id uuid,
  p_actor_employee_id uuid,
  p_reason text,
  p_classification text,
  p_note text,
  p_event_key text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.communication_events where event_key = p_event_key) then
    return;
  end if;

  perform 1 from public.communication_conversations where id = p_conversation_id for update;

  if (select status from public.communication_conversations where id = p_conversation_id) = 'closed' then
    raise exception 'CONVERSATION_ALREADY_CLOSED';
  end if;

  -- Close assignment
  update public.communication_assignments
  set ended_at = now(), end_reason = 'closed'
  where conversation_id = p_conversation_id and ended_at is null;

  -- Close queue entries
  update public.communication_queue_entries
  set status = 'completed', left_at = now(), updated_at = now()
  where conversation_id = p_conversation_id and status in ('waiting','called','assigned');

  -- Update conversation
  update public.communication_conversations
  set status = 'closed', mode = 'closed', closed_at = now(), updated_at = now()
  where id = p_conversation_id;

  -- Log event
  insert into public.communication_events (event_key, event_type, conversation_id, actor_type, actor_id, payload)
  values (p_event_key, 'conversation.closed', p_conversation_id, 'employee', p_actor_employee_id,
    jsonb_build_object('reason', p_reason, 'classification', p_classification, 'note', p_note));
end;
$$;
