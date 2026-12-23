/**
 * Publish dates are entered and shown in India time (Asia/Kolkata, UTC+05:30).
 * India has no daylight saving, so the offset is fixed.
 */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/** ISO timestamp → value for <input type="datetime-local"> in India time ("YYYY-MM-DDTHH:mm"). */
export function isoToIndiaInput(iso: string | undefined): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  return new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 16);
}

/** datetime-local value read as India time → ISO timestamp (UTC). Empty → null. */
export function indiaInputToIso(value: string): string | null {
  if (!value) return null;
  const ms = Date.parse(`${value}+05:30`);
  if (Number.isNaN(ms)) throw new Error('Please enter a valid date and time.');
  return new Date(ms).toISOString();
}

const formatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** "1 Jan 2027, 6:00 am IST" */
export function formatIndiaTime(iso: string): string {
  return `${formatter.format(new Date(iso))} IST`;
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "1 Jan 2027" – the calendar date in India. */
export function formatIndiaDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

/** "6:00 am" – the clock time in India. */
export function formatIndiaClock(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

/** Calendar date in India as "YYYY-MM-DD". */
export function indiaDateKey(iso: string): string {
  return new Date(Date.parse(iso) + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** The moment (ms) the India calendar day containing `iso` ends, i.e. the next midnight IST. */
export function indiaDayEnd(iso: string): number {
  return Date.parse(`${indiaDateKey(iso)}T00:00:00+05:30`) + 24 * 60 * 60 * 1000;
}

/** Day of the week in India, 0 = Sunday. */
export function indiaWeekday(ms = Date.now()): number {
  return new Date(ms + IST_OFFSET_MS).getUTCDay();
}

/**
 * "1 Jan 2027, 6:00 am IST", "1 Jan 2027, 6:00 am – 8:00 am IST" (same day)
 * or "1 Jan 2027, 6:00 am – 3 Jan 2027, 12:00 pm IST".
 */
export function formatIndiaRange(startIso: string, endIso?: string): string {
  if (!endIso) return formatIndiaTime(startIso);
  const start = formatter.format(new Date(startIso));
  const end =
    indiaDateKey(startIso) === indiaDateKey(endIso)
      ? formatIndiaClock(endIso)
      : formatter.format(new Date(endIso));
  return `${start} – ${end} IST`;
}

const dayMonthFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
});

/** Day number and short month in India, for calendar-style date blocks. */
export function indiaDayMonth(iso: string): { day: string; month: string } {
  const parts = dayMonthFormatter.formatToParts(new Date(iso));
  return {
    day: parts.find((p) => p.type === 'day')?.value ?? '',
    month: parts.find((p) => p.type === 'month')?.value ?? '',
  };
}
