import { Button } from '@ashram/ui';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { AuthShell, authInputClass, authLinkClass } from '../layouts/AuthShell';
import { data } from '../lib/data';

const SENT_MESSAGE = 'If this email has an account, a reset link has been sent.';

export function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const redirectTo = window.location.origin + import.meta.env.BASE_URL + 'reset-password';
    try {
      await data.auth.requestPasswordReset(email, redirectTo);
    } catch {
      // Show the same message either way: some errors (such as a per-account
      // rate limit) would otherwise reveal that the account exists.
    }
    setSent(true);
    setSubmitting(false);
  }

  return (
    <AuthShell>
      <h2 className="text-xl">Reset your password</h2>
      {sent ? (
        <div className="mt-4 space-y-5">
          <p role="status" className="text-sand-700 text-sm">
            {SENT_MESSAGE}
          </p>
          <Link to="/login" className={authLinkClass}>
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
          <p className="text-sand-600 text-sm">
            Enter your email and we will send you a link to choose a new password.
          </p>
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
              className={authInputClass}
            />
          </div>
          {error && (
            <p role="alert" className="text-secondary-700 text-sm">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send reset link'}
          </Button>
          <p className="text-center">
            <Link to="/login" className={authLinkClass}>
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
