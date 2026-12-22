import { createDataClient } from '@ashram/data';

const url = import.meta.env.VITE_PUBLIC_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// Stop here rather than fall back to the prototype login.
if (!url || !publishableKey) {
  throw new Error('Supabase settings are missing. Check apps/admin/.env.local.');
}

export const data = createDataClient({ url, publishableKey });
