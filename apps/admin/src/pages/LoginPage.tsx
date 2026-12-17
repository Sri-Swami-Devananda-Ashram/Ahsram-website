import { useI18n } from '@ashram/i18n';
import { Button, Card, LogoPlaceholder, Ornament, PlaceholderNotice } from '@ashram/ui';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { data } from '../lib/data';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-sand-300 bg-white px-3.5 py-2.5 text-base text-sand-900 placeholder:text-sand-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20';

export function LoginPage() {
  const { m } = useI18n();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      await data.auth.signIn(String(form.get('email') ?? ''), String(form.get('password') ?? ''));
      navigate('/', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--color-primary-100),transparent_60%)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoPlaceholder className="size-14" />
          <h1 className="mt-4 text-3xl">{m.site.name}</h1>
          <p className="text-sand-600 mt-1 text-sm tracking-[0.18em] uppercase">Admin Dashboard</p>
          <Ornament className="mt-5" />
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="email" className="text-sand-800 text-sm font-semibold">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="password" className="text-sand-800 text-sm font-semibold">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </div>
            {error && (
              <p role="alert" className="text-secondary-700 text-sm">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>

        <PlaceholderNotice className="mt-6">
          Prototype login: any email and password are accepted. Real, secure sign-in will be added
          with the backend in a later version.
        </PlaceholderNotice>
      </div>
    </main>
  );
}
