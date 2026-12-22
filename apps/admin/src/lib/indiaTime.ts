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
