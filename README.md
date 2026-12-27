# BIZO — Full-stack preview

Live: **https://bizo-blueprint-preview.pages.dev/**

Nairobi estate marketplace preview built on Cloudflare Pages advanced mode (`_worker.js`) with an isolated D1 database, R2 photo bucket, and Workers AI assistant. Production `https://bizo-web.pages.dev/` is untouched.

## Architecture
- `index.html`, `styles.css`, `app.js` — five-destination marketplace UI (Discover | Homes | Mali | Services | Inbox) plus Post, Listing detail, Search & filters, My Building, Account, and Ask BIZO chat.
- `_worker.js` — static asset serving (`env.ASSETS`) + `/api/*` routes; PBKDF2 password hashing, `bizo_sid` HttpOnly session cookie in D1, double-submit CSRF token (`bizo_csrf` cookie + `X-CSRF-Token` header required on every mutating request), photo uploads to R2, server-enforced My Building membership with staff scope/validity/revocation, grounded LLM assistant.
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png` — installable PWA shell.
- `schema.sql` — 14 D1 tables (`users`, `sessions`, `listings`, `listing_photos`, `listing_comments`, `saved_listings`, `conversations`, `messages`, `buildings`, `building_members`, `building_join_requests`, `building_notices`, `building_repairs`, `assistant_faq`).
- `wrangler.toml` — D1 (`DB`), R2 (`PHOTOS`), Workers AI (`AI`) bindings.

## Demo accounts (password `demo1234`)
| Phone | Role |
|---|---|
| `+254700000002` | Buyer, pending Kilimani Heights request |
| `+254700000003` | Active resident, Kilimani Heights |
| `+254700000004` | Caretaker, Kilimani Heights |
| `+254700000005` | Building admin, Kilimani Heights |

## Ask BIZO
Floating lime pill → chat drawer. `POST /api/assistant/ask` grounds `@cf/meta/llama-3.1-8b-instruct` in 12 curated FAQ entries plus D1 listings/descriptions/comments. Explicit guard refuses source files, DB schema, API details and credentials.

## Deploy
```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler pages deploy . --project-name=bizo-blueprint-preview --branch=main
```
GitHub Actions also deploys pushes to `main` to `bizo-blueprint-preview` (never to `bizo-web`).

## Boundaries
No payments, escrow, cart, rent ledgers or building balances. My Building privacy is server-enforced; non-members receive zero private content. Production promotion remains a Gate 3 decision requiring source parity with the real BIZO app.
