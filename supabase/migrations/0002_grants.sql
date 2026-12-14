-- Table privileges for the API roles. Newer Supabase projects do not grant these automatically.
-- Row-level security still decides which rows each user sees. Safe to run more than once.
grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on public.accounts, public.deals, public.contacts, public.activities, public.invitations, public.api_keys to authenticated;
grant select, delete on public.answers to authenticated;
grant select on public.ai_usage, public.memberships, public.organizations to authenticated;
-- Only these two workspace columns are user-editable; plan and billing fields are not.
grant update (name, methodology) on public.organizations to authenticated;

grant execute on function public.my_org(), public.my_invitations(), public.accept_invitation(uuid) to authenticated;
