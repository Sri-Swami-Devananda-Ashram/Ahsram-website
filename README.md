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
