# Ashram-Website

Official Ashram website and admin dashboard

Sri Devananda Ashram / Divine Life Society – public website and private admin dashboard, built as
iterative prototypes (Public Website V1, V2… / Admin Dashboard V1, V2…) for review by the Ashram
group.

> **Status: Prototype Version 1.** All text, images and data are clearly labelled placeholders.
> No backend, login security or payment processing is connected yet.

## Requirements

- Node.js **22.22 or newer** (tested with Node 26) and npm 10+

## Getting started

```bash
npm install          # once, installs everything for all apps and packages

npm run dev:public   # Public website   → http://localhost:5173
npm run dev:admin    # Admin dashboard  → http://localhost:5174
```

Run each in its own terminal to use both at once. The admin prototype accepts **any** email and
password.

## Scripts (run from the repository root)

| Command                    | What it does                                                      |
| -------------------------- | ----------------------------------------------------------------- |
| `npm run dev:public`       | Start the public site with live reload (port 5173)                |
| `npm run dev:admin`        | Start the admin dashboard with live reload (port 5174)            |
| `npm run dev:public:phone` | Same, reachable from phones on the same Wi-Fi (see "Network" URL) |
| `npm run dev:admin:phone`  | Same, reachable from phones on the same Wi-Fi (see "Network" URL) |
| `npm run build`            | Production build of both apps                                     |
| `npm run preview:public`   | Serve the built public site locally (port 4173)                   |
| `npm run preview:admin`    | Serve the built admin dashboard locally (port 4174)               |
| `npm run typecheck`        | TypeScript check of every app and package                         |
| `npm run lint`             | ESLint                                                            |
| `npm run format`           | Format all files with Prettier                                    |

Build output: `apps/public/build/client/` and `apps/admin/dist/` – plain static files that can be
uploaded to any static host.

## Deployment (Vercel – public website only)

The public website is deployed to Vercel as static files. The **admin dashboard is not deployed**
until secure sign-in exists.

Configuration lives in [`vercel.json`](vercel.json) at the repository root:

- `npm ci` at the root (the site needs the shared `packages/`), then `npm run build:public`
- the fallback page is copied to `404.html`, so unknown addresses show the Ashram's "Page not
  found" page with a real 404 status
- only `apps/public/build/client` is published
- headers: `X-Robots-Tag: noindex, nofollow` while the site shows placeholder content, long-term
  caching for hashed files in `/assets`, and basic security headers

[`.vercelignore`](.vercelignore) keeps `node_modules`, build output, review screenshots and any
`.env` files out of the upload. No environment variables are needed.

Deploy from the repository root with the Vercel CLI (no global install needed):

```bash
npx vercel login         # once, sign in through the browser
npx vercel               # first run: link/create the project (keep the root directory as ./)
npx vercel --prod        # publish to the project's public .vercel.app address
```

**Before the official launch:** remove the `X-Robots-Tag` header from `vercel.json` and review
`apps/public/public/robots.txt`, so search engines can index the site.

### Admin dashboard review deployment (private)

The admin prototype accepts any credentials, so it may only be deployed behind **Vercel
Deployment Protection**. It is a separate Vercel project, `sri-devananda-ashram-admin`, configured
by [`apps/admin/vercel.json`](apps/admin/vercel.json) (install and build at the repository root,
publish `dist`, every route rewritten to `index.html`, `noindex` and security headers).

Project settings in the Vercel dashboard, set **before** the first deployment:

- Root Directory: `apps/admin` (keep "Include files outside the root directory" enabled)
- Deployment Protection: Vercel Authentication **on**, scope **All Deployments**
- Environment variable `VITE_PUBLIC_SITE_URL` = the public site URL (not a secret)

The repository root is linked to the public project (`.vercel/`), so deploy the admin with the
admin project's IDs set for that terminal session only:

```powershell
$env:VERCEL_ORG_ID = "<orgId from .vercel/project.json>"
$env:VERCEL_PROJECT_ID = "<admin project ID from the dashboard>"
npx vercel          # protected preview first; check it, then: npx vercel --prod
```

Always confirm in a private browser window that the admin URL asks for a Vercel login.

## Repository layout

```
apps/
  public/     Public website (React Router, pre-rendered pages)
  admin/      Admin dashboard (React single-page app)
packages/
  ui/         Design tokens + shared components
  types/      Shared TypeScript data models
  i18n/       Languages and interface text (English now; Hindi, Telugu planned)
  data/       Data access – mock now, Supabase later
docs/
  architecture.md   How it fits together, Supabase / i18n / payments plans
  design-system.md  Colours, fonts, components
  feedback/         Review feedback log per prototype version
```

## Technology

React 19 · TypeScript · Tailwind CSS 4 · React Router 8 · Vite 7. See
[docs/architecture.md](docs/architecture.md) for the reasoning, including the Vite 7 /
`@rollup/wasm-node` choice needed on PCs with Windows Smart App Control.
