-- RepTrace schema. Run once in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  plan text not null default 'free' check (plan in ('free','starter','growth','scale')),
  plan_status text not null default 'active' check (plan_status in ('active','past_due','canceled')),
  stripe_customer_id text,
  stripe_subscription_id text,
  methodology text not null default 'MEDDPICC',
  created_at timestamptz not null default now()
);

create table public.memberships (
  org_id uuid not null references public.organizations on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  email text not null,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id),
  unique (user_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  email text not null check (email = lower(email)),
  created_at timestamptz not null default now(),
  unique (org_id, email)
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  domain text not null default '',
  industry text not null default '',
  created_at timestamptz not null default now(),
  unique (org_id, id),
  unique (org_id, name)
);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  account_id uuid not null,
  name text not null check (char_length(name) between 1 and 160),
  amount numeric(14,2) not null default 0 check (amount >= 0),
  stage text not null default 'Discovery' check (stage in ('Discovery','Qualification','Proposal','Negotiation','Commit','Closed Won','Closed Lost')),
  close_date date,
  owner text not null default '',
  next_step text not null default '',
  created_at timestamptz not null default now(),
  unique (org_id, id),
  unique (org_id, account_id, name),
  foreign key (org_id, account_id) references public.accounts (org_id, id) on delete cascade
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  account_id uuid not null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null default '',
  title text not null default '',
  buying_role text not null default 'other' check (buying_role in ('economic_buyer','champion','decision_maker','influencer','blocker','other')),
  created_at timestamptz not null default now(),
  unique (org_id, id),
  foreign key (org_id, account_id) references public.accounts (org_id, id) on delete cascade
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  account_id uuid not null,
  deal_id uuid,
  contact_id uuid,
  type text not null check (type in ('email','call','meeting','note')),
  direction text not null default 'outbound' check (direction in ('inbound','outbound')),
  occurred_at timestamptz not null,
  subject text not null default '',
  body text not null default '' check (char_length(body) <= 60000),
  file_path text,
  created_at timestamptz not null default now(),
  foreign key (org_id, account_id) references public.accounts (org_id, id) on delete cascade,
  foreign key (org_id, deal_id) references public.deals (org_id, id) on delete set null (deal_id),
  foreign key (org_id, contact_id) references public.contacts (org_id, id) on delete set null (contact_id)
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  user_id uuid references auth.users on delete set null,
  deal_id uuid,
  question text not null,
  cache_key text not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table public.ai_usage (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations on delete cascade,
  created_at timestamptz not null default now()
);

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null,
  prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  email text not null,
  name text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);

create table public.stripe_events (id text primary key, created_at timestamptz not null default now());

create index on public.deals (org_id, account_id);
create index on public.contacts (org_id, account_id);
create index on public.activities (org_id, deal_id, occurred_at desc);
create index on public.activities (org_id, account_id, occurred_at desc);
create index on public.answers (org_id, cache_key);
create index on public.ai_usage (org_id, created_at);

create or replace function public.my_org() returns uuid
language sql stable security definer set search_path = public as
$$ select org_id from memberships where user_id = auth.uid() $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare new_org uuid;
begin
  insert into organizations (name) values (coalesce(nullif(new.raw_user_meta_data->>'company',''), 'My workspace')) returning id into new_org;
  insert into memberships (org_id, user_id, role, email, full_name)
  values (new_org, new.id, 'owner', lower(new.email), coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- An invited, email-confirmed user can move into the inviting workspace.
create or replace function public.accept_invitation(invite uuid) returns void
language plpgsql security definer set search_path = public as $$
declare inv invitations; u auth.users;
begin
  select * into u from auth.users where id = auth.uid();
  if u.email_confirmed_at is null then raise exception 'Confirm your email first'; end if;
  select * into inv from invitations where id = invite and email = lower(u.email);
  if inv.id is null then raise exception 'Invitation not found'; end if;
  perform 1 from organizations where id = inv.org_id for update;
  if (select count(*) from memberships where org_id = inv.org_id) >= plan_limit(inv.org_id, 'seats') then raise exception 'That workspace has no free seats'; end if;
  update memberships set org_id = inv.org_id, role = 'member' where user_id = u.id;
  delete from invitations where id = inv.id;
end $$;

create or replace function public.my_invitations() returns table (id uuid, org_name text)
language sql stable security definer set search_path = public as $$
  select i.id, o.name from invitations i join organizations o on o.id = i.org_id
  join auth.users u on lower(u.email) = i.email
  where u.id = auth.uid() and u.email_confirmed_at is not null and i.org_id <> public.my_org()
$$;

-- Atomically reserve one AI answer against the monthly limit. Returns the usage row id, or null when exhausted.
create or replace function public.consume_ai_credit(p_org uuid, p_limit int) returns bigint
language plpgsql security definer set search_path = public as $$
declare used int; new_id bigint;
begin
  perform 1 from organizations where id = p_org for update;
  select count(*) into used from ai_usage where org_id = p_org and created_at >= date_trunc('month', now());
  if used >= p_limit then return null; end if;
  insert into ai_usage (org_id) values (p_org) returning id into new_id;
  return new_id;
end $$;
revoke all on function public.consume_ai_credit(uuid,int) from public, anon, authenticated;
grant execute on function public.consume_ai_credit(uuid,int) to service_role;

-- Plan limits are enforced here too, so direct API calls cannot bypass them. Keep in step with src/lib/plans.ts.
create or replace function public.plan_limit(p_org uuid, kind text) returns int
language sql stable security definer set search_path = public as $$
  select case kind
    when 'deals' then case p when 'starter' then 50 when 'growth' then 250 when 'scale' then 2000 else 5 end
    else case p when 'starter' then 3 when 'growth' then 10 when 'scale' then 50 else 1 end end
  from (select case when plan_status = 'active' then plan else 'free' end as p from organizations where id = p_org) o
$$;

create or replace function public.enforce_deal_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare open_count int;
begin
  if new.stage like 'Closed%' then return new; end if;
  if tg_op = 'UPDATE' then
    if old.stage not like 'Closed%' then return new; end if;
  end if;
  perform 1 from organizations where id = new.org_id for update;
  select count(*) into open_count from deals where org_id = new.org_id and stage not like 'Closed%';
  if open_count >= plan_limit(new.org_id, 'deals') then raise exception 'Open deal limit reached for your plan'; end if;
  return new;
end $$;
create trigger deal_limit before insert or update of stage on public.deals for each row execute function public.enforce_deal_limit();

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.invitations enable row level security;
alter table public.accounts enable row level security;
alter table public.deals enable row level security;
alter table public.contacts enable row level security;
alter table public.activities enable row level security;
alter table public.answers enable row level security;
alter table public.ai_usage enable row level security;
alter table public.api_keys enable row level security;
alter table public.leads enable row level security;
alter table public.stripe_events enable row level security;

create policy org_read on public.organizations for select using (id = public.my_org());
create policy org_update on public.organizations for update
  using (id = public.my_org() and exists (select 1 from public.memberships m where m.user_id = auth.uid() and m.role = 'owner'));
-- Users may rename and configure the workspace, never change plan or billing fields.
revoke update on public.organizations from authenticated, anon;
grant update (name, methodology) on public.organizations to authenticated;

create policy member_read on public.memberships for select using (org_id = public.my_org());

create policy invite_owner on public.invitations for all
  using (org_id = public.my_org() and exists (select 1 from public.memberships m where m.user_id = auth.uid() and m.role = 'owner'))
  with check (org_id = public.my_org() and exists (select 1 from public.memberships m where m.user_id = auth.uid() and m.role = 'owner'));

create policy tenant on public.accounts for all using (org_id = public.my_org()) with check (org_id = public.my_org());
create policy tenant on public.deals for all using (org_id = public.my_org()) with check (org_id = public.my_org());
create policy tenant on public.contacts for all using (org_id = public.my_org()) with check (org_id = public.my_org());
create policy tenant on public.activities for all using (org_id = public.my_org()) with check (org_id = public.my_org());
create policy tenant_read on public.answers for select using (org_id = public.my_org());
create policy tenant_delete on public.answers for delete using (org_id = public.my_org());
create policy tenant_read on public.ai_usage for select using (org_id = public.my_org());
create policy tenant on public.api_keys for all using (org_id = public.my_org()) with check (org_id = public.my_org());
-- leads and stripe_events: service role only.

insert into storage.buckets (id, name, public, file_size_limit) values ('uploads','uploads',false,5242880) on conflict do nothing;
create policy uploads_rw on storage.objects for all to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = public.my_org()::text)
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = public.my_org()::text);
