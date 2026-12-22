import type { AnnouncementInput } from '@ashram/data';
import type { Announcement, LocalizedText, PublishStatus } from '@ashram/types';
import { Button, cn } from '@ashram/ui';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { indiaInputToIso, isoToIndiaInput } from '../../lib/indiaTime';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-sand-300 bg-white px-3.5 py-2.5 text-base text-sand-900 placeholder:text-sand-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20 aria-invalid:border-secondary-700';
const labelClass = 'text-sand-800 text-sm font-semibold';

const STATUS_OPTIONS: { value: PublishStatus; label: string }[] = [
  { value: 'draft', label: 'Draft – not shown on the website' },
  { value: 'published', label: 'Published – shown within the dates above' },
  { value: 'archived', label: 'Archived – kept for reference, not shown' },
];

type FieldErrors = Partial<Record<'title' | 'publishUntil' | 'publishFrom', string>>;

function text(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim();
}

/** English is required; empty translations are left out so the site falls back to English. */
function localized(en: string, hi: string, te: string): LocalizedText {
  const value: LocalizedText = { en };
  if (hi) value.hi = hi;
  if (te) value.te = te;
  return value;
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-secondary-700 mt-1 text-sm">
          {error}
        </p>
      ) : (
        hint && <p className="text-sand-500 mt-1 text-xs">{hint}</p>
      )}
    </div>
  );
}

export function AnnouncementForm({
  announcement,
  onSubmit,
  onCancel,
}: {
  /** null = new announcement. */
  announcement: Announcement | null;
  onSubmit: (input: AnnouncementInput) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const a = announcement;
  const hasTranslations = Boolean(a?.title.hi || a?.title.te || a?.body.hi || a?.body.te);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const errors: FieldErrors = {};

    const titleEn = text(form, 'title_en');
    if (!titleEn) errors.title = 'Please enter an English title.';

    let publishFrom: string | null = null;
    let publishUntil: string | null = null;
    try {
      publishFrom = indiaInputToIso(text(form, 'publish_from'));
    } catch (e) {
      errors.publishFrom = (e as Error).message;
    }
    try {
      publishUntil = indiaInputToIso(text(form, 'publish_until'));
    } catch (e) {
      errors.publishUntil = (e as Error).message;
    }
    if (publishFrom && publishUntil && Date.parse(publishUntil) <= Date.parse(publishFrom)) {
      errors.publishUntil = '"Publish until" must be after "Publish from".';
    }

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) {
      const name = errors.title
        ? 'title_en'
        : errors.publishFrom
          ? 'publish_from'
          : 'publish_until';
      (event.currentTarget.elements.namedItem(name) as HTMLElement | null)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: localized(titleEn, text(form, 'title_hi'), text(form, 'title_te')),
        body: localized(text(form, 'body_en'), text(form, 'body_hi'), text(form, 'body_te')),
        publishFrom,
        publishUntil,
        status: form.get('status') as PublishStatus,
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save the announcement.');
      setSaving(false);
    }
  }

  const f = (name: string) => `${id}-${name}`;
  const invalid = (key: keyof FieldErrors, name: string) =>
    fieldErrors[key]
      ? { 'aria-invalid': true as const, 'aria-describedby': `${f(name)}-error` }
      : {};

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
        <Field label="Title (English) *" htmlFor={f('title_en')} error={fieldErrors.title}>
          <input
            id={f('title_en')}
            name="title_en"
            defaultValue={a?.title.en}
            required
            maxLength={200}
            className={inputClass}
            {...invalid('title', 'title_en')}
          />
        </Field>
        <Field label="Message (English)" htmlFor={f('body_en')}>
          <textarea
            id={f('body_en')}
            name="body_en"
            defaultValue={a?.body.en}
            rows={4}
            className={cn(inputClass, 'resize-y')}
          />
        </Field>

        <details open={hasTranslations} className="border-sand-200 group rounded-xl border">
          <summary className="text-secondary-900 cursor-pointer list-none px-4 py-3 text-sm font-semibold select-none [&::-webkit-details-marker]:hidden">
            <span className="text-primary-700 mr-2 inline-block transition-transform group-open:rotate-90">
              ›
            </span>
            Hindi and Telugu <span className="text-sand-500 font-normal">(optional)</span>
          </summary>
          <div className="border-sand-200 space-y-5 border-t px-4 py-4">
            <p className="text-sand-600 text-sm">
              Leave blank to show the English text to visitors reading in that language.
            </p>
            <Field label="Title (Hindi)" htmlFor={f('title_hi')}>
              <input
                id={f('title_hi')}
                name="title_hi"
                lang="hi"
                defaultValue={a?.title.hi}
                maxLength={200}
                className={inputClass}
              />
            </Field>
            <Field label="Message (Hindi)" htmlFor={f('body_hi')}>
              <textarea
                id={f('body_hi')}
                name="body_hi"
                lang="hi"
                defaultValue={a?.body.hi}
                rows={3}
                className={cn(inputClass, 'resize-y')}
              />
            </Field>
            <Field label="Title (Telugu)" htmlFor={f('title_te')}>
              <input
                id={f('title_te')}
                name="title_te"
                lang="te"
                defaultValue={a?.title.te}
                maxLength={200}
                className={inputClass}
              />
            </Field>
            <Field label="Message (Telugu)" htmlFor={f('body_te')}>
              <textarea
                id={f('body_te')}
                name="body_te"
                lang="te"
                defaultValue={a?.body.te}
                rows={3}
                className={cn(inputClass, 'resize-y')}
              />
            </Field>
          </div>
        </details>

        <fieldset>
          <legend className={labelClass}>Show on the website</legend>
          <p className="text-sand-500 mt-0.5 text-xs">
            Optional. India time (IST). Leave blank to show straight away and until unpublished.
          </p>
          <div className="mt-1 grid gap-4 sm:grid-cols-2">
            <Field label="From" htmlFor={f('publish_from')} error={fieldErrors.publishFrom}>
              <input
                id={f('publish_from')}
                name="publish_from"
                type="datetime-local"
                defaultValue={isoToIndiaInput(a?.publishFrom)}
                className={inputClass}
                {...invalid('publishFrom', 'publish_from')}
              />
            </Field>
            <Field label="Until" htmlFor={f('publish_until')} error={fieldErrors.publishUntil}>
              <input
                id={f('publish_until')}
                name="publish_until"
                type="datetime-local"
                defaultValue={isoToIndiaInput(a?.publishUntil)}
                className={inputClass}
                {...invalid('publishUntil', 'publish_until')}
              />
            </Field>
          </div>
        </fieldset>

        <Field label="Status" htmlFor={f('status')}>
          <select
            id={f('status')}
            name="status"
            defaultValue={a?.status ?? 'draft'}
            className={inputClass}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        {formError && (
          <p
            role="alert"
            className="border-secondary-200 bg-secondary-50 text-secondary-800 rounded-lg border px-3.5 py-2.5 text-sm"
          >
            {formError}
          </p>
        )}
      </div>

      <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : a ? 'Save changes' : 'Add announcement'}
        </Button>
      </div>
    </form>
  );
}
