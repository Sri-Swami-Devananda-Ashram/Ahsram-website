# Architecture

## Overview

One repository (npm workspaces) containing two independent applications and four shared packages.

```
apps/public   → Public Ashram website   (React Router framework mode, pre-rendered static HTML)
apps/admin    → Private admin dashboard (React Router data mode, single-page app)

packages/ui     → Design tokens (Tailwind theme) + shared React components
packages/types  → TypeScript domain models (events, schedule, donations…)
packages/i18n   → Locales, UI message catalogues, translation helpers
packages/data   → Data-access interfaces + mock implementations (Supabase later)
```

Dependency direction (no cycles):

```
apps/*  →  ui, i18n, data  →  types
```

Shared packages export TypeScript source directly (no separate build step); Vite compiles them as
part of each app.

## Technology decisions

| Area       | Choice                                                          | Why                                                  |
| ---------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| UI         | React 19 + TypeScript (strict)                                  | Requested stack; type safety across apps             |
| Styling    | Tailwind CSS v4, tokens in `packages/ui`                        | One place to change branding for both apps           |
| Public app | React Router 8 framework mode, `ssr: false` + `prerender: true` | Real HTML per page for SEO, hostable as static files |
| Admin app  | React Router 8 data mode (`createBrowserRouter`)                | Private SPA; no SEO needed; loaders for data + auth  |
| Build      | Vite 7 with `@rollup/wasm-node`                                 | See "Build tooling note" below                       |
| Fonts      | Self-hosted via `@fontsource-variable`                          | No third-party requests; works offline               |

### Build tooling note (Windows Smart App Control)

The development PC has Windows **Smart App Control** enabled, which blocks the unsigned native
binaries used by Vite 8 (Rolldown) and by Rollup. To keep that security feature on:

- Vite is pinned to **v7** (still maintained, supported by React Router 8).
- The root `package.json` contains an npm `overrides` entry that replaces `rollup` with
  `@rollup/wasm-node` – the official WebAssembly build of Rollup, which works on every OS.

Revisit when moving to Vite 8: test whether `node -e "import('rolldown')"` works on the PCs used for
development.

## Public website (`apps/public`)

- `app/routes.ts` – route table. Every page is a file in `app/routes/`.
- `app/root.tsx` – HTML document shell, global CSS, `I18nProvider`, error boundary.
- `app/components/SiteLayout.tsx` – prototype banner, header, footer around every page.
- `app/config/site.ts` – prototype version number, navigation items, `pageMeta()` for `<title>`.
- Planned sections currently render `ComingSoon`; replacing one with a real page only touches its
  route file.
- `npm run build:public` writes static files to `apps/public/build/client/` (one `index.html` per
  route plus assets). Any static host can serve that folder.
- Deployed as its own Vercel project, configured by the root `vercel.json`. That file also
  redirects the old `/admin` addresses to the admin project.

## Admin dashboard (`apps/admin`)

- `src/router.tsx` – routes. The `/` layout route has a loader that redirects to `/login` when no
  user is signed in.
- `src/config/nav.ts` – sidebar items; items marked `planned` show a "coming soon" page.
- `src/lib/data.ts` – the single data client used by all pages.
- Page data is loaded with React Router `loader` functions exported from the page file.
- `index.html` and `public/robots.txt` tell search engines not to index the dashboard.
- Deployed as a separate Vercel project (root directory `apps/admin`, settings in
  `apps/admin/vercel.json`) at the root of its own address, https://ashram-admin.vercel.app/. Vite
  `base` is `/`, the build goes to `apps/admin/dist/`, and every path that is not a real file is
  served `index.html` so page refreshes work. See the README for the project settings.
- **Prototype login accepts any credentials** (stored in `sessionStorage`). It is not secure and
  is clearly labelled in the UI.

## Data layer (`packages/data`) – path to Supabase

UI code depends only on the interfaces in `repositories.ts` (`ContentRepository`,
`EnquiryRepository`, `DonationRepository`, `AuthService`) obtained from `createDataClient()`.

Version 1 returns `mock/*` implementations with clearly labelled sample data. To integrate
Supabase later:

1. Create tables matching `packages/types` (multilingual fields as `jsonb`, see below).
2. Add `src/supabase/*` implementing the same interfaces.
3. Switch `createDataClient()` to the Supabase implementation (driven by environment variables).
4. Enable Row Level Security: public read of `published` rows only; writes for admin roles only.

No page or component should need to change.

**Public site and live data:** pages are pre-rendered at build time. When content becomes dynamic,
either trigger a rebuild on content change (simple, fastest pages) or fetch fresh data in the
browser with `clientLoader` on pages that change often (events, announcements).

## Internationalisation (English now; Hindi & Telugu later)

Two kinds of text are handled separately:

| Kind                                       | Where it lives                     | How it is translated                                  |
| ------------------------------------------ | ---------------------------------- | ----------------------------------------------------- |
| **UI text** (menus, buttons, headings)     | `packages/i18n/src/messages/en.ts` | Add `hi.ts` / `te.ts` that `satisfies Messages`       |
| **Content** (events, schedule, teachings…) | Database, typed as `LocalizedText` | `{ en, hi?, te? }` – falls back to English if missing |

Components never hard-code UI text in the public site; they read it with `useI18n()`:

```tsx
const { m, t, path } = useI18n();
m.nav.about; // UI string in the active language
t(event.title); // database content in the active language (English fallback)
path('/about'); // locale-aware link: "/about", later "/hi/about"
```

**URL strategy:** English at the root (`/about`), other languages prefixed (`/hi/about`,
`/te/about`) – good for SEO and shareable links.

Steps to launch a language later:

1. Add `messages/hi.ts` (`export const hi = { … } satisfies Messages`) and register it in
   `I18nProvider.tsx`.
2. Set `enabled: true` in `locales.ts`.
3. In `apps/public/app/routes.ts`, add a `:lang` prefixed copy of the page routes and pass the
   locale from the URL to `I18nProvider`; add a language switcher to the header.
4. Load the Noto Devanagari / Telugu fonts in `packages/ui/src/fonts.ts` (font stacks already
   list them).

## Donations & payments (planned, not implemented)

Reserved now so nothing needs restructuring later:

- `packages/types/src/donation.ts` – `Donation`, `Donor` (incl. PAN), `Money` (amounts in paise),
  `PaymentStatus`, `Receipt80G`.
- `packages/data/src/payments.ts` – `PaymentGateway` interface; V1 uses `paymentsDisabled`.

Planned Razorpay flow:

1. Browser submits donor details + amount → **server-side function** (e.g. Supabase Edge Function)
   creates a Razorpay order with the secret key.
2. Browser opens Razorpay Checkout using the order id and the _public_ key id only.
3. Razorpay webhook → server verifies the signature → donation marked `paid`.
4. If an 80G receipt was requested → server generates a numbered receipt PDF and emails it.

The Razorpay secret key and PAN data must never be exposed to the browser. Receipt numbering and
80G wording must be confirmed with the Ashram's accountant.

## Versioning of prototypes

- Version numbers live in `apps/public/app/config/site.ts` and `apps/admin/src/config/nav.ts`
  (`PROTOTYPE.version`) and show in the banner.
- Each reviewed version is tagged in git: `public-v1`, `admin-v1`, `public-v2`, …
- Feedback per version is recorded in `docs/feedback/` (see the README there).
- Set `PROTOTYPE.enabled = false` to remove the banner for the final release.
