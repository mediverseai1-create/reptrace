# RepTrace

Evidence-backed pipeline answers: import activity, score deal risk, ask questions with sources.
Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Supabase, Gemini, Stripe payment links.

## Run locally
    npm install
    cp .env.example .env.local   # fill in values
    npm run dev
Checks: `npm run typecheck`, `npm test`, `npm run build`.
Live check (needs `.env.local` and a build; creates and deletes a temporary user): `node --env-file=.env.local scripts/e2e.mjs`.

## 1. Supabase
1. SQL Editor: run `supabase/migrations/0001_init.sql` and then `0002_grants.sql`, before anyone signs up.
2. Authentication > URL configuration: set the Site URL to your domain and add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs.
3. Keep "Confirm email" switched on (team invitations rely on it).
4. Configure custom SMTP before launch; the built-in mailer is heavily rate limited.

## 2. Gemini
Create a key in Google AI Studio and set `GEMINI_API_KEY`. `GEMINI_MODEL` overrides the default.

## 3. Stripe
1. Each payment link must be a **monthly recurring** USD price of 47, 57 or 97. The webhook matches the plan by amount,
   so promotion codes or tax added on top would stop a payment matching.
2. Developers > Webhooks: endpoint `https://YOUR-DOMAIN/api/stripe/webhook`, events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `customer.subscription.updated`, `customer.subscription.deleted`.
3. Set `STRIPE_WEBHOOK_SECRET` to the endpoint's signing secret.
The supplied links are **test mode**. Replace them with live links, and the secret with the live one, before selling.

## 4. Hostinger (managed Node.js Web App)
Needs a plan that includes Node.js web apps (Business web hosting or Cloud).
1. hPanel > Websites > Add website > Node.js Web App > Import Git repository > this repo, branch `main`.
2. Framework Next.js, Node 22 or 24. Install `npm install`, build `npm run build`, start `npm start`.
3. Add every variable from `.env.example` **before the first build**: `NEXT_PUBLIC_*` values are compiled in,
   so redeploy after changing any of them. Set `NEXT_PUBLIC_SITE_URL` to the https domain.
4. Deploy, then connect the custom domain in hPanel (Domains), let it issue SSL, update
   `NEXT_PUBLIC_SITE_URL`, Supabase URLs and the Stripe endpoint, and redeploy.
The app relies on server rendering, route handlers and `proxy.ts`; do not use static export.
Hostinger's Linux is too old for Next's native compiler (needs glibc 2.30). Keep `--webpack` in the build script and
the config as `next.config.mjs`; Next then uses its WebAssembly compiler. A "Failed to load swc" warning there is expected.

## Where form submissions go
Contact, pricing and newsletter forms are stored in the `leads` table. No email is sent; check it in Supabase.

## Not built
Mailbox, calendar and CRM OAuth sync, call recording, SSO, certifications. See `docs/AUDIT.md`.
