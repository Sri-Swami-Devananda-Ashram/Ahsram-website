import '@ashram/ui/fonts';
import './app.css';

import { I18nProvider, LOCALE_CONFIG } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { Container, buttonClasses } from '@ashram/ui';
import type { ReactNode } from 'react';
import {
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from 'react-router';
import type { Route } from './+types/root';

export const links: Route.LinksFunction = () => [
  // Temporary icons (neutral placeholder) – replace the files in /public when the official logo arrives.
  { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang={LOCALE_CONFIG[DEFAULT_LOCALE].htmlLang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#fdfbf7" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <I18nProvider locale={DEFAULT_LOCALE}>
      <Outlet />
    </I18nProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const title = isRouteErrorResponse(error)
    ? `${error.status} – ${error.statusText}`
    : 'Something went wrong';
  const detail =
    import.meta.env.DEV && error instanceof Error ? error.stack : 'Please try again later.';
  return (
    <main className="py-24">
      <Container className="max-w-2xl text-center">
        <h1 className="text-4xl">{title}</h1>
        <pre className="text-sand-700 mt-6 overflow-x-auto text-left text-sm whitespace-pre-wrap">
          {detail}
        </pre>
        <Link to="/" className={buttonClasses('outline', 'md', 'mt-8')}>
          Return to Home
        </Link>
      </Container>
    </main>
  );
}
