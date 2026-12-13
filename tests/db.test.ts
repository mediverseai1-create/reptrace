// Runs the real migration in an in-process Postgres with minimal stand-ins for Supabase's auth and storage schemas.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const stubs = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int);
create table storage.objects (bucket_id text, name text);
create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n, '/') $$;
grant usage on schema public, auth to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`;
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";

test("schema: tenancy, billing protection, limits and credits", async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(stubs);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  await db.exec(`insert into auth.users values ('${A}','a@x.test','{"company":"A Co"}',now()), ('${B}','b@x.test','{}',now())`);
  const orgOf = async (u: string) => (await db.query<{ org_id: string }>(`select org_id from memberships where user_id='${u}'`)).rows[0].org_id;
  const [orgA, orgB] = [await orgOf(A), await orgOf(B)];
  assert.notEqual(orgA, orgB);

  const as = async (u: string, sql: string) => {
    await db.exec(`select set_config('test.uid','${u}',false); set role authenticated`);
    try { return await db.query<Record<string, unknown>>(sql); } finally { await db.exec("reset role"); }
  };
  const acc = (await as(A, `insert into accounts (org_id,name) values ('${orgA}','Acme') returning id`)).rows[0].id;

  assert.equal((await as(B, "select * from accounts")).rows.length, 0, "B cannot read A");
  await assert.rejects(as(B, `insert into accounts (org_id,name) values ('${orgA}','Intruder')`), /row-level security/);
  await assert.rejects(as(B, `insert into deals (org_id,account_id,name) values ('${orgB}','${acc}','x')`), /foreign key/, "no cross-tenant link");
  await assert.rejects(as(A, `update organizations set plan='scale' where id='${orgA}'`), /permission denied/, "users cannot grant themselves a plan");
  await assert.rejects(as(A, `insert into ai_usage (org_id) values ('${orgA}')`), /row-level security/);
  await assert.rejects(as(A, `select consume_ai_credit('${orgA}', 999)`), /permission denied/);
  assert.equal((await as(A, "select * from leads")).rows.length, 0);

  for (let i = 1; i <= 5; i++) await as(A, `insert into deals (org_id,account_id,name) values ('${orgA}','${acc}','d${i}')`);
  await assert.rejects(as(A, `insert into deals (org_id,account_id,name) values ('${orgA}','${acc}','d6')`), /limit reached/);
  await as(A, `insert into deals (org_id,account_id,name,stage) values ('${orgA}','${acc}','old','Closed Lost')`);
  await assert.rejects(as(A, `update deals set stage='Discovery' where name='old'`), /limit reached/);
  await as(A, `update deals set amount=10 where name='d1'`);
  await db.exec(`update organizations set plan='starter' where id='${orgA}'`);
  await as(A, `insert into deals (org_id,account_id,name) values ('${orgA}','${acc}','d6')`);

  const credit = async () => (await db.query<{ c: unknown }>(`select consume_ai_credit('${orgA}', 2) c`)).rows[0].c;
  assert.ok(await credit()); assert.ok(await credit()); assert.equal(await credit(), null);

  await db.exec(`insert into invitations (org_id,email) values ('${orgA}','b@x.test')`);
  const inv = (await as(B, "select id from my_invitations()")).rows[0].id;
  await as(B, `select accept_invitation('${inv}')`);
  assert.equal(await orgOf(B), orgA);
});
