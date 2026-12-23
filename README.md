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
npm run dev:admin    # Admin dashboard  → http://localhost:5174/admin/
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

## Deployment (Vercel – two projects)

The two apps are **two separate Vercel projects** built from this same repository:

| Project | Root directory | Address                          | Settings file                                      | Output                     |
| ------- | -------------- | -------------------------------- | -------------------------------------------------- | -------------------------- |
| Public  | repo root      | the site's existing address      | [`vercel.json`](vercel.json)                       | `apps/public/build/client` |
| Admin   | `apps/admin`   | https://ashram-admin.vercel.app/ | [`apps/admin/vercel.json`](apps/admin/vercel.json) | `apps/admin/dist`          |

Both projects run `npm ci` at the repository root, because the apps need the shared `packages/`.

**Public project** ([`vercel.json`](vercel.json), one [Vercel service](https://vercel.com/docs/services)
called `public`):

- Builds with `npm run build:public`. The fallback page is copied to `404.html`, so unknown
  addresses show the Ashram's "Page not found" page with a real 404 status.
- `/admin` and `/admin/…` redirect to the same path on the admin address. The redirects are
  temporary (`permanent: false`) for now; make them permanent once the move is settled.
- Headers: `X-Robots-Tag: noindex, nofollow`, long-term caching for hashed files in `/assets`, and
  basic security headers.

**Admin project** (settings in the Vercel dashboard):

| Setting                                  | Value                             |
| ---------------------------------------- | --------------------------------- |
| Root Directory                           | `apps/admin`                      |
| Include files outside the root directory | On                                |
| Framework Preset                         | Vite                              |
| Install Command                          | `cd ../.. && npm ci`              |
| Build Command                            | `cd ../.. && npm run build:admin` |
| Output Directory                         | `dist`                            |
| Node.js version                          | 22.x                              |

- Environment variables (read at build time, so redeploy after changing them):
  `VITE_PUBLIC_SUPABASE_URL`, `VITE_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `VITE_PUBLIC_SITE_URL`
  (the public site's full address, used by the "View website" link).
- Built with Vite `base: '/'`, so it is served at the root of its own address.
  [`apps/admin/vercel.json`](apps/admin/vercel.json) sends every path that is not a real file to
  `index.html`, so refreshing any page works, and sets the same kind of headers as the public
  site. [`apps/admin/public/robots.txt`](apps/admin/public/robots.txt) disallows everything.
- Supabase → Authentication → URL Configuration → Redirect URLs must include
  `https://ashram-admin.vercel.app/reset-password`, or password reset links will not return to the
  admin.

[`.vercelignore`](.vercelignore) keeps `node_modules`, build output, review screenshots and any
`.env` files out of CLI uploads.

Deploy the public project from the repository root with the Vercel CLI (no global install needed):

```bash
npx vercel login         # once, sign in through the browser
npx vercel dev           # run the public site locally
npx vercel               # preview deployment – check / and that /admin redirects
npx vercel --prod        # publish
```

**Admin access:** the admin is reachable by anyone who has its address. Sign-in uses Supabase, and
only accounts with an admin role can get in.

**Before the official launch:** remove the `X-Robots-Tag` header from the `public` service in
`vercel.json` and review `apps/public/public/robots.txt`, so search engines can index the site.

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
