/**
 * Rules for a "Plan a Visit" request, shared by the form (apps/public/app/routes/plan-visit.tsx)
 * and the serverless function (apps/public/api/plan-visit.js), so both check the same things.
 * They mirror the CHECK constraints in supabase/migrations/20261222010000_visit_requests.sql.
 *
 * Files in api/ whose path starts with "_" are not turned into endpoints by Vercel.
 */

/** @typedef {'darshan' | 'satsang' | 'event' | 'stay' | 'other'} VisitPurpose */
/** @typedef {'name' | 'phone' | 'email' | 'visit_date' | 'visitors' | 'purpose' | 'message'} VisitField */

/**
 * @typedef {object} VisitRequest
 * @property {string} name
 * @property {string} phone
 * @property {string | null} email
 * @property {string} visit_date  YYYY-MM-DD
 * @property {number} visitors
 * @property {VisitPurpose} purpose
 * @property {string | null} message
 */

/** @type {readonly VisitPurpose[]} */
export const VISIT_PURPOSES = ['darshan', 'satsang', 'event', 'stay', 'other'];

/** @type {readonly VisitField[]} */
export const VISIT_FIELDS = [
  'name',
  'phone',
  'email',
  'visit_date',
  'visitors',
  'purpose',
  'message',
];

export const VISIT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 200,
  visitorsMin: 1,
  visitorsMax: 100,
  messageMax: 1000,
  daysAhead: 180,
};

/** The Ashram is in India, so "today" for the server is the date in IST. */
export const ASHRAM_TIME_ZONE = 'Asia/Kolkata';

const PHONE_RE = /^\+?[0-9]{10,15}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Today's date as YYYY-MM-DD, in the given time zone (default: the browser's or server's own).
 * @param {Date} [now]
 * @param {string} [timeZone]
 */
export function isoDate(now = new Date(), timeZone) {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
}

/**
 * Adds whole days to a YYYY-MM-DD date.
 * @param {string} date
 * @param {number} days
 */
export function addDays(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, (d ?? 1) + days)).toISOString().slice(0, 10);
}

/**
 * Earliest and latest visit dates allowed, counted from `today`.
 * @param {string} today YYYY-MM-DD
 * @param {number} [graceDays] extra days allowed before `today` (for visitors in other time zones)
 */
export function visitDateRange(today, graceDays = 0) {
  return { min: addDays(today, -graceDays), max: addDays(today, VISIT_LIMITS.daysAhead) };
}

/** Removes spaces, dashes, dots and brackets people often type in phone numbers. */
export function normalisePhone(value) {
  return String(value ?? '').replace(/[\s\-.()]/g, '');
}

/** @param {unknown} value */
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** @param {string} date */
function isRealDate(date) {
  if (!DATE_RE.test(date)) return false;
  return addDays(date, 0) === date; // rejects e.g. 2027-02-30
}

/**
 * Checks and cleans a request. Returns the row to store, or the names of the invalid fields.
 * @param {Record<string, unknown>} input
 * @param {{ min: string, max: string }} dateRange from visitDateRange()
 * @returns {{ ok: true, value: VisitRequest } | { ok: false, errors: VisitField[] }}
 */
export function validateVisitRequest(input, dateRange) {
  /** @type {VisitField[]} */
  const errors = [];

  const name = text(input.name);
  if (name.length < VISIT_LIMITS.nameMin || name.length > VISIT_LIMITS.nameMax) errors.push('name');

  const phone = normalisePhone(text(input.phone));
  if (!PHONE_RE.test(phone)) errors.push('phone');

  const email = text(input.email);
  if (email && (email.length > VISIT_LIMITS.emailMax || !EMAIL_RE.test(email))) {
    errors.push('email');
  }

  const visitDate = text(input.visit_date);
  if (!isRealDate(visitDate) || visitDate < dateRange.min || visitDate > dateRange.max) {
    errors.push('visit_date');
  }

  const visitorsText =
    typeof input.visitors === 'number' ? String(input.visitors) : text(input.visitors);
  const visitors = Number(visitorsText);
  if (
    !/^\d+$/.test(visitorsText) ||
    visitors < VISIT_LIMITS.visitorsMin ||
    visitors > VISIT_LIMITS.visitorsMax
  ) {
    errors.push('visitors');
  }

  const purpose = /** @type {VisitPurpose} */ (text(input.purpose));
  if (!VISIT_PURPOSES.includes(purpose)) errors.push('purpose');

  const message = text(input.message);
  if (message.length > VISIT_LIMITS.messageMax) errors.push('message');

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      phone,
      email: email ? email.toLowerCase() : null,
      visit_date: visitDate,
      visitors,
      purpose,
      message: message || null,
    },
  };
}
