// Checks the configured services without printing any key.
// Usage: node --env-file=.env.local scripts/check-services.mjs
const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service, GEMINI_API_KEY: gemini, GEMINI_MODEL: model = "gemini-2.5-flash" } = process.env;

const show = async (name, req) => {
  try {
    const res = await req;
    console.log(name, res.status, res.ok ? "" : (await res.text()).slice(0, 300));
    return res;
  } catch (e) { console.log(name, "failed:", e.message); }
};
const as = (key) => ({ headers: { apikey: key, Authorization: `Bearer ${key}` } });

const settings = await show("auth (anon key)", fetch(`${url}/auth/v1/settings`, as(anon)));
if (settings?.ok) {
  const s = await settings.json();
  console.log("  signups disabled:", s.disable_signup, "| email auto-confirm:", s.mailer_autoconfirm);
}
for (const t of ["organizations", "deals", "leads", "api_keys"]) await show(`table ${t}`, fetch(`${url}/rest/v1/${t}?select=id&limit=1`, as(service)));
await show("uploads bucket", fetch(`${url}/storage/v1/bucket/uploads`, as(service)));
await show(`gemini ${model}`, fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
  method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": gemini },
  body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with OK" }] }] }),
}));
