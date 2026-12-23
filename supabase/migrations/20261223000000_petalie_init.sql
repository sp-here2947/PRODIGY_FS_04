-- ═══════════════════════════════════════════════════════════════════════════
--  Petalie · initial Supabase schema
--  ---------------------------------------------------------------------------
--  Apply this file once to a fresh Supabase project, either from the SQL
--  editor or with `supabase db push`. It is written to be safe to re-run.
--
--  What it creates
--    • profiles, conversations, conversation_participants, messages,
--      conversation_reads (with constraints and indexes)
--    • triggers: auto-create a profile for every new auth user, keep
--      updated_at fresh, and bump a conversation when a message arrives
--    • row-level security so people only ever see their own conversations
--    • RPCs: start_conversation(p_other_user_id) and
--      mark_conversation_read(p_conversation_id)
--    • Realtime publication for messages, profiles, participants, conversations
--    • a private Storage bucket "chat-images" + its access policies
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────────
--  1. Tables
-- ───────────────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'New friend',
  avatar_key text not null default 'luna',
  avatar_url text,
  status_text text not null default 'New here — say hi!',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (char_length(btrim(display_name)) between 2 and 40),
  constraint profiles_avatar_key_valid check (avatar_key in ('luna', 'maya', 'jun', 'elodie', 'sora', 'nina')),
  constraint profiles_status_text_length check (char_length(status_text) <= 90)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null default '',
  image_path text,
  created_at timestamptz not null default now(),
  constraint messages_content_length check (char_length(content) <= 2000),
  constraint messages_image_path_length check (image_path is null or char_length(image_path) <= 512),
  constraint messages_has_body check (char_length(btrim(content)) > 0 or image_path is not null)
);

create table if not exists public.conversation_reads (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

-- ───────────────────────────────────────────────────────────────────────────
--  2. Indexes
-- ───────────────────────────────────────────────────────────────────────────

create index if not exists conversation_participants_user_id_idx
  on public.conversation_participants (user_id);

create index if not exists conversations_updated_at_idx
  on public.conversations (updated_at desc);

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at);

create index if not exists messages_sender_id_idx
  on public.messages (sender_id);

create index if not exists conversation_reads_user_id_idx
  on public.conversation_reads (user_id);

-- ───────────────────────────────────────────────────────────────────────────
--  3. Helper & trigger functions
-- ───────────────────────────────────────────────────────────────────────────

-- Keep updated_at accurate on profiles and conversations.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Cast text to uuid without ever raising (used by Storage path policies).
create or replace function public.safe_uuid(p_value text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_value is null or p_value = '' then
    return null;
  end if;
  return p_value::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

-- Single source of truth for "can this user read this room?". SECURITY DEFINER
-- so RLS policies on other tables can reuse it without recursive policy checks.
create or replace function public.is_conversation_participant(p_conversation_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_conversation_id is not null
    and p_user_id is not null
    and exists (
      select 1
      from public.conversation_participants cp
      where cp.conversation_id = p_conversation_id
        and cp.user_id = p_user_id
    );
$$;

-- Create a public profile for every new Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_name text;
  v_avatar text;
begin
  v_name := btrim(coalesce(v_meta ->> 'display_name', v_meta ->> 'name', ''));
  if char_length(v_name) < 2 then
    v_name := btrim(coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), ''));
  end if;
  if char_length(v_name) < 2 then
    v_name := 'New friend';
  end if;
  v_name := left(v_name, 40);

  v_avatar := coalesce(v_meta ->> 'avatar_key', 'luna');
  if v_avatar not in ('luna', 'maya', 'jun', 'elodie', 'sora', 'nina') then
    v_avatar := 'luna';
  end if;

  insert into public.profiles (id, display_name, avatar_key, status_text)
  values (new.id, v_name, v_avatar, 'New here — say hi!')
  on conflict (id) do nothing;

  return new;
end;
$$;

-- When a message lands: bump the room so realtime participants re-sort, and
-- mark it read for its sender (sending a message implies you have read the room).
create or replace function public.touch_conversation_on_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
     set updated_at = greatest(updated_at, new.created_at)
   where id = new.conversation_id;

  insert into public.conversation_reads (conversation_id, user_id, last_read_at)
  values (new.conversation_id, new.sender_id, new.created_at)
  on conflict (conversation_id, user_id)
  do update set last_read_at = greatest(excluded.last_read_at, public.conversation_reads.last_read_at);

  return new;
end;
$$;

-- Triggers
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at
  before update on public.conversations
  for each row execute function public.set_updated_at();

drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function public.touch_conversation_on_message();

-- auth.users lives in Supabase's managed auth schema, so guard the trigger in
-- case this file is ever replayed against a plain Postgres database.
do $do$
begin
  if to_regclass('auth.users') is not null then
    execute 'drop trigger if exists on_auth_user_created on auth.users';
    execute 'create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user()';
  end if;
end
$do$;

-- Backfill profiles for accounts that already existed before this migration.
do $do$
begin
  if to_regclass('auth.users') is not null then
    execute $sql$
      insert into public.profiles (id, display_name, avatar_key, status_text)
      select
        u.id,
        case
          when char_length(btrim(coalesce(u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'name', ''))) between 2 and 40
            then btrim(coalesce(u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'name', ''))
          when char_length(btrim(coalesce(u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'name', ''))) > 40
            then left(btrim(coalesce(u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'name', '')), 40)
          else 'New friend'
        end,
        case
          when u.raw_user_meta_data ->> 'avatar_key' in ('luna', 'maya', 'jun', 'elodie', 'sora', 'nina')
            then u.raw_user_meta_data ->> 'avatar_key'
          else 'luna'
        end,
        'New here — say hi!'
      from auth.users u
      on conflict (id) do nothing
    $sql$;
  end if;
end
$do$;

-- ───────────────────────────────────────────────────────────────────────────
--  4. Row-Level Security
-- ───────────────────────────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.conversation_reads enable row level security;

-- profiles: every signed-in member can find people to chat with; you may only
-- create or change your own row.
drop policy if exists "Signed-in members can view profiles" on public.profiles;
create policy "Signed-in members can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Members create their own profile" on public.profiles;
create policy "Members create their own profile"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

drop policy if exists "Members update their own profile" on public.profiles;
create policy "Members update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- conversations: read-only for their participants. Rooms are created and
-- populated exclusively through the start_conversation RPC below.
drop policy if exists "Participants can view their conversations" on public.conversations;
create policy "Participants can view their conversations"
  on public.conversations for select
  to authenticated
  using (public.is_conversation_participant(id, (select auth.uid())));

-- conversation_participants: you can see the membership rows of rooms you are in.
drop policy if exists "Participants can view who is in their rooms" on public.conversation_participants;
create policy "Participants can view who is in their rooms"
  on public.conversation_participants for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

-- messages: readable by room participants; insertable only as yourself in a room
-- you belong to. There is deliberately no update or delete policy, so sent
-- messages stay as they were written.
drop policy if exists "Participants can read messages in their rooms" on public.messages;
create policy "Participants can read messages in their rooms"
  on public.messages for select
  to authenticated
  using (public.is_conversation_participant(conversation_id, (select auth.uid())));

drop policy if exists "Participants can send messages as themselves" on public.messages;
create policy "Participants can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

-- conversation_reads: you can only see and touch your own read markers.
drop policy if exists "Members can view their own read markers" on public.conversation_reads;
create policy "Members can view their own read markers"
  on public.conversation_reads for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Members can add their own read markers" on public.conversation_reads;
create policy "Members can add their own read markers"
  on public.conversation_reads for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

drop policy if exists "Members can update their own read markers" on public.conversation_reads;
create policy "Members can update their own read markers"
  on public.conversation_reads for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

-- Table privileges: start from zero for API roles, then grant only what the
-- policies above are meant to allow.
revoke all on table public.profiles from anon, public;
revoke all on table public.conversations from anon, public;
revoke all on table public.conversation_participants from anon, public;
revoke all on table public.messages from anon, public;
revoke all on table public.conversation_reads from anon, public;

grant select, insert, update on table public.profiles to authenticated;
grant select on table public.conversations to authenticated;
grant select on table public.conversation_participants to authenticated;
grant select, insert on table public.messages to authenticated;
grant select, insert, update on table public.conversation_reads to authenticated;

-- ───────────────────────────────────────────────────────────────────────────
--  5. RPCs
-- ───────────────────────────────────────────────────────────────────────────

-- Returns the existing private room between the caller and p_other_user_id,
-- or creates one with both participants and fresh read markers.
create or replace function public.start_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_conversation_id uuid;
  v_lock_key bigint;
begin
  if v_me is null then
    raise exception 'You need to be signed in to start a conversation.' using errcode = '28000';
  end if;

  if p_other_user_id is null or p_other_user_id = v_me then
    raise exception 'Please choose someone else to write to.' using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles p where p.id = p_other_user_id) then
    raise exception 'That person does not have a Petalie profile yet.' using errcode = 'P0002';
  end if;

  -- Serialise simultaneous "start a chat" taps for the same pair of people so
  -- two duplicate rooms can never be created at the same moment.
  v_lock_key := hashtextextended(
    least(v_me::text, p_other_user_id::text) || ':' || greatest(v_me::text, p_other_user_id::text),
    0
  );
  perform pg_advisory_xact_lock(v_lock_key);

  select cp1.conversation_id
    into v_conversation_id
    from public.conversation_participants cp1
    join public.conversation_participants cp2
      on cp2.conversation_id = cp1.conversation_id
   where cp1.user_id = v_me
     and cp2.user_id = p_other_user_id
   order by cp1.conversation_id
   limit 1;

  if v_conversation_id is not null then
    return v_conversation_id;
  end if;

  insert into public.conversations (created_by)
  values (v_me)
  returning id into v_conversation_id;

  insert into public.conversation_participants (conversation_id, user_id)
  values (v_conversation_id, v_me), (v_conversation_id, p_other_user_id);

  insert into public.conversation_reads (conversation_id, user_id, last_read_at)
  values (v_conversation_id, v_me, now()), (v_conversation_id, p_other_user_id, now())
  on conflict (conversation_id, user_id) do nothing;

  return v_conversation_id;
end;
$$;

-- Marks everything in a room as read for the signed-in caller.
create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'You need to be signed in to do that.' using errcode = '28000';
  end if;

  if p_conversation_id is null or not public.is_conversation_participant(p_conversation_id, v_me) then
    raise exception 'You are not part of that conversation.' using errcode = '42501';
  end if;

  insert into public.conversation_reads (conversation_id, user_id, last_read_at)
  values (p_conversation_id, v_me, now())
  on conflict (conversation_id, user_id)
  do update set last_read_at = excluded.last_read_at;
end;
$$;

-- Function privileges
revoke all on function public.is_conversation_participant(uuid, uuid) from public, anon;
grant execute on function public.is_conversation_participant(uuid, uuid) to authenticated;

revoke all on function public.safe_uuid(text) from public, anon;
grant execute on function public.safe_uuid(text) to authenticated;

revoke all on function public.start_conversation(uuid) from public, anon;
grant execute on function public.start_conversation(uuid) to authenticated;

revoke all on function public.mark_conversation_read(uuid) from public, anon;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.touch_conversation_on_message() from public, anon, authenticated;

-- ───────────────────────────────────────────────────────────────────────────
--  6. Realtime
-- ───────────────────────────────────────────────────────────────────────────

do $do$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end
$do$;

do $do$
declare
  v_table text;
begin
  foreach v_table in array array['messages', 'profiles', 'conversation_participants', 'conversations']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_table);
    end if;
  end loop;
end
$do$;

-- ───────────────────────────────────────────────────────────────────────────
--  7. Storage · private "chat-images" bucket
--     Objects live at:  chat-images/{uploader_user_id}/{conversation_id}/{uuid}.{ext}
--     The bucket is private, so images are only ever read through short-lived
--     signed URLs created for the signed-in user.
-- ───────────────────────────────────────────────────────────────────────────

do $do$
begin
  if to_regclass('storage.buckets') is not null then
    execute $sql$
      insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values (
        'chat-images',
        'chat-images',
        false,
        5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      )
      on conflict (id) do update
        set name = excluded.name,
            public = false,
            file_size_limit = excluded.file_size_limit,
            allowed_mime_types = excluded.allowed_mime_types
    $sql$;
  end if;
end
$do$;

do $do$
begin
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "petalie chat images: participants can view" on storage.objects';
    execute $sql$
      create policy "petalie chat images: participants can view"
        on storage.objects for select
        to authenticated
        using (
          bucket_id = 'chat-images'
          and public.is_conversation_participant(
            public.safe_uuid((storage.foldername(name))[2]),
            (select auth.uid())
          )
        )
    $sql$;

    execute 'drop policy if exists "petalie chat images: members upload to their own folder" on storage.objects';
    execute $sql$
      create policy "petalie chat images: members upload to their own folder"
        on storage.objects for insert
        to authenticated
        with check (
          bucket_id = 'chat-images'
          and (storage.foldername(name))[1] = (select auth.uid())::text
          and public.is_conversation_participant(
            public.safe_uuid((storage.foldername(name))[2]),
            (select auth.uid())
          )
          and lower(storage.extension(name)) = any (array['jpg', 'jpeg', 'png', 'webp', 'gif'])
        )
    $sql$;

    execute 'drop policy if exists "petalie chat images: uploaders can remove their own photos" on storage.objects';
    execute $sql$
      create policy "petalie chat images: uploaders can remove their own photos"
        on storage.objects for delete
        to authenticated
        using (
          bucket_id = 'chat-images'
          and (storage.foldername(name))[1] = (select auth.uid())::text
        )
    $sql$;
  end if;
end
$do$;
