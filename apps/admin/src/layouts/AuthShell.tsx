import { useI18n } from '@ashram/i18n';
import { Card, LogoPlaceholder, Ornament } from '@ashram/ui';
import type { ReactNode } from 'react';

export const authInputClass =
  'mt-1.5 block w-full rounded-lg border border-sand-300 bg-white px-3.5 py-2.5 text-base text-sand-900 placeholder:text-sand-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20';

export const authLinkClass =
  'text-primary-700 hover:text-primary-800 -my-1.5 py-1.5 text-sm font-semibold';

/** Centered card with the site header, shared by the sign-in and password pages. */
export function AuthShell({ children }: { children: ReactNode }) {
  const { m } = useI18n();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--color-primary-100),transparent_60%)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoPlaceholder className="size-14" />
          <h1 className="mt-4 text-3xl">{m.site.name}</h1>
          <p className="text-sand-600 mt-1 text-sm tracking-[0.18em] uppercase">Admin Dashboard</p>
          <Ornament className="mt-5" />
        </div>
        <Card>{children}</Card>
      </div>
    </main>
  );
}
