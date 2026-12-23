/**
 * POST /api/plan-visit – stores a "Plan a Visit" request in public.visit_requests.
 *
 * Runs as a Vercel serverless function (Node). Visitors never talk to Supabase directly:
 * this function checks the request and inserts it with the secret key, which bypasses RLS
 * (see supabase/migrations/20261222010000_visit_requests.sql).
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables,
 * or apps/public/.env.local for `npm run dev`):
 *   SUPABASE_URL          – project URL (falls back to VITE_PUBLIC_SUPABASE_URL)
 *   SUPABASE_SECRET_KEY   – secret key (sb_secret_…). Server only: never prefix it with VITE_.
 *
 * Responses (JSON):
 *   201 { ok: true }
 *   400 { error: 'invalid', fields: ['phone', …] }   – field names match the form
 *   400 / 413 / 415 { error: 'bad_request' | 'too_large' | 'unsupported_media_type' }
 *   500 { error: 'server' }
 */
import { createClient } from '@supabase/supabase-js';
import {
  ASHRAM_TIME_ZONE,
  isoDate,
  validateVisitRequest,
  visitDateRange,
} from './_lib/visit-request.js';

/** A request is a few hundred bytes; anything far bigger is not from the form. */
const MAX_BODY_BYTES = 10_000;

/** @type {import('@supabase/supabase-js').SupabaseClient | undefined} */
let client;

function supabase() {
  if (client) return client;
  const url = process.env.SUPABASE_URL || process.env.VITE_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return undefined;
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

/**
 * @param {number} status
 * @param {Record<string, unknown>} body
 */
function json(status, body) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** @param {Request} request */
export async function POST(request) {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return json(415, { error: 'unsupported_media_type' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'too_large' });

  /** @type {unknown} */
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return json(400, { error: 'bad_request' });
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return json(400, { error: 'bad_request' });
  }
  const fields = /** @type {Record<string, unknown>} */ (input);

  // Honeypot: a hidden field people never see. Bots that fill it get a normal
  // success reply, so they have no reason to try again, but nothing is stored.
  if (typeof fields.website === 'string' && fields.website.trim() !== '') {
    return json(201, { ok: true });
  }

  // One day of grace so a visitor west of India, for whom it is still "yesterday"
  // in IST terms, can choose their own today.
  const range = visitDateRange(isoDate(new Date(), ASHRAM_TIME_ZONE), 1);
  const result = validateVisitRequest(fields, range);
  if (!result.ok) return json(400, { error: 'invalid', fields: result.errors });

  const db = supabase();
  if (!db) {
    console.error('plan-visit: SUPABASE_URL or SUPABASE_SECRET_KEY is not set');
    return json(500, { error: 'server' });
  }

  const { error } = await db.from('visit_requests').insert(result.value);
  if (error) {
    // Log the code only: the message could echo the visitor's details.
    console.error('plan-visit: insert failed', error.code);
    return json(500, { error: 'server' });
  }

  return json(201, { ok: true });
}
