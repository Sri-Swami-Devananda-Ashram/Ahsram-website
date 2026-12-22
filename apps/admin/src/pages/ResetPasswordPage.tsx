import { Button } from '@ashram/ui';
import { useState, type FormEvent } from 'react';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { AuthShell, authInputClass, authLinkClass } from '../layouts/AuthShell';
import { data } from '../lib/data';

const MIN_LENGTH = 8;

/** The reset link signs the user in; without that session the link is unusable. */
export async function loader() {
  return { user: await data.auth.getCurrentUser() };
}

export function ResetPasswordPage() {
  const { user } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    const confirm = String(form.get('confirm') ?? '');
    if (password.length < MIN_LENGTH) {
      setError(`Password must be at least ${MIN_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await data.auth.updatePassword(password);
      navigate('/', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your password.');
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <AuthShell>
        <h2 className="text-xl">Reset your password</h2>
        <p role="alert" className="text-secondary-700 mt-4 text-sm">
          This link is invalid or has expired
        </p>
        <p className="mt-5">
          <Link to="/forgot-password" className={authLinkClass}>
            Request a new reset link
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h2 className="text-xl">Choose a new password</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
        {/* Lets password managers save the new password against the right account. */}
        <input type="hidden" name="username" autoComplete="username" value={user.email} />
        <div>
          <label htmlFor="password" className="text-sand-800 text-sm font-semibold">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={MIN_LENGTH}
            required
            className={authInputClass}
          />
          <p className="text-sand-500 mt-1 text-xs">At least {MIN_LENGTH} characters.</p>
        </div>
        <div>
          <label htmlFor="confirm" className="text-sand-800 text-sm font-semibold">
            Confirm password
          </label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={MIN_LENGTH}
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
          {submitting ? 'Saving…' : 'Save new password'}
        </Button>
      </form>
    </AuthShell>
  );
}
