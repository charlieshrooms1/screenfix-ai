# ScreenFix AI

**Show me what broke.**

Upload a screenshot or a short screen recording of a Windows, website, or software problem. ScreenFix AI returns numbered repair steps with boxes drawn on the frames.

This repo is a complete Next.js app. It runs locally with zero API keys (demo auth + seeded examples). Live vision, Stripe billing, Supabase auth, Resend mail, and R2 storage activate when the matching environment variables are set.

## Local run

You need a current Node.js 20+ runtime and a working `ffmpeg` binary if you want video frame extraction. Images work without ffmpeg.

```bash
cd screenfix-ai
cp .env.example .env.local   # optional — all keys can stay blank
# install dependencies, then:
#   package.json scripts:  dev | build | start
```

Open http://localhost:3000. Create an account on `/signup` (local signed cookie + JSON store under `data/`). You get one demo diagnosis credit. Seeded example results are at:

- `/examples/windows-installer-failed`
- `/examples/chrome-wont-load`
- `/examples/confusing-windows-setting`

The `dev` script starts the Next.js app. The `build` script must succeed before `start`.

### ffmpeg

The diagnose route calls the system `ffmpeg` / `ffprobe` binaries to pull key frames from MP4/WEBM. If they are missing, video uploads are rejected with a clear error and screenshots still work.

Debian/Ubuntu: `sudo apt install ffmpeg`

## Environment variables

See `.env.example`. Nothing in that file is a real credential.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | recommended | Stripe redirects, embed snippet |
| `AUTH_SECRET` | no | HMAC for local session cookies (auto-generated into `data/.auth-secret`) |
| `OPENAI_API_KEY` | for live diagnose | GPT-4o vision (preferred if set) |
| `OPENAI_VISION_MODEL` | no | defaults to `gpt-4o` |
| `ANTHROPIC_API_KEY` | alternative vision | used when OpenAI is unset |
| `ANTHROPIC_VISION_MODEL` | no | defaults to `claude-sonnet-4-20250514` |
| `SUPABASE_URL` + `SUPABASE_ANON_KEY` | no | hosted email+password; otherwise local demo auth |
| `STRIPE_SECRET_KEY` | for payments | Checkout + customer portal |
| `STRIPE_WEBHOOK_SECRET` | with Stripe | webhook signature |
| `STRIPE_PRICE_ONE_REPAIR` | with Stripe | one-time $7 |
| `STRIPE_PRICE_PERSONAL` | with Stripe | $15/month |
| `STRIPE_PRICE_BUSINESS` | with Stripe | $79/month |
| `STRIPE_PRICE_SUPPORT` | with Stripe | $249/month |
| `RESEND_API_KEY` / `RESEND_FROM` / `SUPPORT_INBOX` | no | refund-request mail; otherwise logged to console |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` | no | S3-compatible uploads; otherwise `./uploads` |

If no vision key is set, `/api/diagnose` returns a setup state telling you to add `OPENAI_API_KEY`. It does **not** invent a fake diagnosis. Seeded `/examples/*` pages are static and labeled as samples.

## Stripe products to create

In Stripe Dashboard → Products, create exactly these (names and amounts). Copy each **Price id** (`price_...`) into the matching env var.

1. **One repair** — $7.00 USD, one-time → `STRIPE_PRICE_ONE_REPAIR` — grants 1 diagnosis credit.
2. **Personal** — $15.00 USD, recurring monthly → `STRIPE_PRICE_PERSONAL` — 10 diagnoses / month.
3. **Small business** — $79.00 USD, recurring monthly → `STRIPE_PRICE_BUSINESS` — 100 diagnoses / month + shared history stub.
4. **Support company** — $249.00 USD, recurring monthly → `STRIPE_PRICE_SUPPORT` — 500 diagnoses / month + team access stub + branded reports stub.

Webhook endpoint: `https://<your-domain>/api/stripe/webhook`

Events to send: `checkout.session.completed`, `invoice.paid`, `customer.subscription.deleted`.

Enable the Customer Portal so `/api/billing/portal` can open it.

Local webhook test: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

## Vercel deploy notes

1. Push this folder (do not commit `.env.local`, `data/store.json`, or `uploads/`).
2. New Vercel project → this repo → Framework Preset: Next.js.
3. Paste env vars from `.env.example`. Set `NEXT_PUBLIC_APP_URL` to the production URL.
4. Serverless functions need `ffmpeg` for video. Vercel’s default image does not include it; either document that production is images-only, or install ffmpeg via a build step / use a container that has it.
5. Local JSON under `data/` is ephemeral on serverless. For production auth/db, set Supabase (and R2 for media). Stripe webhooks still work as-is.
6. Increase the function duration if diagnoses time out (vision + annotation can exceed 10s).

## What is real vs stubbed

**Complete**

- Landing, examples, pricing, privacy, terms, embed snippet
- Email+password auth (Supabase or local signed cookie + JSON store)
- Upload (png/jpg/webp/mp4/webm), rate limits, PII heuristics
- Diagnose pipeline: ffmpeg frames → vision JSON → sharp annotations
- Results page, follow-up chat, save-or-expire, feedback + refund request
- Stripe Checkout, webhook entitlements, customer portal, credit metering
- Demo mode when Stripe is absent (limited credits, labeled demo)

**Stubbed / documented**

- Small-business shared history (plan exists; no multi-seat UI)
- Support-company team access and branded PDF reports
- Chrome extension (intentionally out of scope)

## Scope

In: Windows problems, website/software errors, install failures, confusing settings, “what do I click next?”

Out: financial-account takeovers, identity-verification bypasses, dangerous system modifications. Those are refused without consuming a paid credit.

## Layout

```
src/app/            pages + API routes
src/components/     UI
src/lib/            auth, db, vision, stripe, media, pii
data/               local JSON store (gitignored contents)
uploads/            local media (gitignored contents)
```

## Scripts

package.json defines `dev` (local server), `build` (production compile — must succeed), `start` (serve the build), and `lint`.

From this directory: install dependencies, then run those scripts with your Node package manager.
