import { SLUG_MAX_LENGTH, SLUG_PATTERN, SLUG_TAKEN, type EventInput } from '@ashram/data';
import type { AshramEvent, LocalizedText, PublishStatus } from '@ashram/types';
import { cn } from '@ashram/ui';
import { useId, useState, type FormEvent } from 'react';
import { formText, inputClass, localized, optionalLocalized } from '../../lib/formValues';
import { indiaInputToIso, isoToIndiaInput } from '../../lib/indiaTime';
import { slugify } from '../../lib/slug';
import { Field, FormError, FormFooter, TranslationsSection } from '../form';

const STATUS_OPTIONS: { value: PublishStatus; label: string }[] = [
  { value: 'draft', label: 'Draft – not shown on the website' },
  { value: 'published', label: 'Published – shown on the website' },
  { value: 'archived', label: 'Archived – kept for reference, not shown' },
];

type FieldKey =
  'title' | 'slug' | 'summary' | 'description' | 'location' | 'startsAt' | 'endsAt' | 'imageUrl';
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Input name to focus for each field, in on-screen order. */
const FOCUS_ORDER: [FieldKey, string][] = [
  ['title', 'title_en'],
  ['slug', 'slug'],
  ['summary', 'summary_en'],
  ['description', 'description_en'],
  ['location', 'location_en'],
  ['startsAt', 'starts_at'],
  ['endsAt', 'ends_at'],
  ['imageUrl', 'image_url'],
];

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Translations without English would show nothing to English readers. */
function missingEnglish(value: LocalizedText | null): boolean {
  return Boolean(value && !value.en && (value.hi || value.te));
}

export function EventForm({
  event,
  onSubmit,
  onCancel,
}: {
  /** null = new event. */
  event: AshramEvent | null;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const e = event;
  const [title, setTitle] = useState(e?.title.en ?? '');
  const [slug, setSlug] = useState(e?.slug ?? '');
  // An existing event keeps its address unless staff change it, so shared links keep working.
  const [slugEdited, setSlugEdited] = useState(e !== null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const hasTranslations = Boolean(
    e && [e.title, e.summary, e.description, e.location].some((v) => v && (v.hi || v.te)),
  );

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function onSlugChange(value: string) {
    setSlugEdited(true);
    setSlug(value.toLowerCase().replace(/\s+/g, '-'));
  }

  function focusField(form: HTMLFormElement, errors: FieldErrors) {
    const name = FOCUS_ORDER.find(([key]) => errors[key])?.[1];
    if (name) (form.elements.namedItem(name) as HTMLElement | null)?.focus();
  }

  async function handleSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const formEl = ev.currentTarget;
    const form = new FormData(formEl);
    const errors: FieldErrors = {};

    const titleEn = title.trim();
    if (!titleEn) errors.title = 'Please enter an English title.';

    const slugValue = slug.trim();
    if (!slugValue) {
      errors.slug = 'Please enter a web address.';
    } else if (!SLUG_PATTERN.test(slugValue)) {
      errors.slug =
        'Use only lowercase letters, numbers and single hyphens, for example "guru-purnima-2027".';
    }

    const summaryEn = formText(form, 'summary_en');
    if (!summaryEn) errors.summary = 'Please enter an English summary.';

    const description = optionalLocalized(
      formText(form, 'description_en'),
      formText(form, 'description_hi'),
      formText(form, 'description_te'),
    );
    if (missingEnglish(description)) {
      errors.description = 'Please add the English description, or clear the translations.';
    }
    const location = optionalLocalized(
      formText(form, 'location_en'),
      formText(form, 'location_hi'),
      formText(form, 'location_te'),
    );
    if (missingEnglish(location)) {
      errors.location = 'Please add the English location, or clear the translations.';
    }

    let startsAt: string | null = null;
    let endsAt: string | null = null;
    try {
      startsAt = indiaInputToIso(formText(form, 'starts_at'));
      if (!startsAt) errors.startsAt = 'Please enter the start date and time.';
    } catch (err) {
      errors.startsAt = (err as Error).message;
    }
    try {
      endsAt = indiaInputToIso(formText(form, 'ends_at'));
    } catch (err) {
      errors.endsAt = (err as Error).message;
    }
    if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
      errors.endsAt = 'The end must be after the start.';
    }

    const imageUrl = formText(form, 'image_url');
    if (imageUrl && !isHttpsUrl(imageUrl)) {
      errors.imageUrl = 'Please enter a full link starting with https://';
    }

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0 || !startsAt) {
      focusField(formEl, errors);
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        slug: slugValue,
        title: localized(titleEn, formText(form, 'title_hi'), formText(form, 'title_te')),
        summary: localized(summaryEn, formText(form, 'summary_hi'), formText(form, 'summary_te')),
        description,
        location,
        startsAt,
        endsAt,
        imageUrl: imageUrl || null,
        status: form.get('status') as PublishStatus,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save the event.';
      if (message === SLUG_TAKEN) {
        setFieldErrors({ slug: message });
        focusField(formEl, { slug: message });
      } else {
        setFormError(message);
      }
      setSaving(false);
    }
  }

  const f = (name: string) => `${id}-${name}`;
  const invalid = (key: FieldKey, name: string) =>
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
            value={title}
            onChange={(ev) => onTitleChange(ev.target.value)}
            required
            maxLength={200}
            className={inputClass}
            {...invalid('title', 'title_en')}
          />
        </Field>

        <Field
          label="Web address *"
          htmlFor={f('slug')}
          error={fieldErrors.slug}
          hint={
            <>
              <span className="break-all">
                Page address: /events/<span className="text-sand-700">{slug || '…'}</span>
              </span>
              {e
                ? ' · Changing it breaks links that were already shared.'
                : ' · Made from the title; you can change it.'}
            </>
          }
        >
          <input
            id={f('slug')}
            name="slug"
            value={slug}
            onChange={(ev) => onSlugChange(ev.target.value)}
            required
            maxLength={SLUG_MAX_LENGTH}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={cn(inputClass, 'font-mono text-sm')}
            {...invalid('slug', 'slug')}
          />
        </Field>

        <Field
          label="Summary (English) *"
          htmlFor={f('summary_en')}
          error={fieldErrors.summary}
          hint="One or two sentences shown in event lists."
        >
          <textarea
            id={f('summary_en')}
            name="summary_en"
            defaultValue={e?.summary.en}
            required
            rows={2}
            maxLength={500}
            className={cn(inputClass, 'resize-y')}
            {...invalid('summary', 'summary_en')}
          />
        </Field>

        <Field
          label="Description (English)"
          htmlFor={f('description_en')}
          error={fieldErrors.description}
        >
          <textarea
            id={f('description_en')}
            name="description_en"
            defaultValue={e?.description?.en}
            rows={5}
            className={cn(inputClass, 'resize-y')}
            {...invalid('description', 'description_en')}
          />
        </Field>

        <Field
          label="Location (English)"
          htmlFor={f('location_en')}
          error={fieldErrors.location}
          hint="For example: Main hall, or the full address if the event is elsewhere."
        >
          <input
            id={f('location_en')}
            name="location_en"
            defaultValue={e?.location?.en}
            maxLength={300}
            className={inputClass}
            {...invalid('location', 'location_en')}
          />
        </Field>

        <TranslationsSection open={hasTranslations}>
          {(
            [
              ['hi', 'Hindi'],
              ['te', 'Telugu'],
            ] as const
          ).map(([lang, name]) => (
            <div key={lang} className="space-y-5">
              <Field label={`Title (${name})`} htmlFor={f(`title_${lang}`)}>
                <input
                  id={f(`title_${lang}`)}
                  name={`title_${lang}`}
                  lang={lang}
                  defaultValue={e?.title[lang]}
                  maxLength={200}
                  className={inputClass}
                />
              </Field>
              <Field label={`Summary (${name})`} htmlFor={f(`summary_${lang}`)}>
                <textarea
                  id={f(`summary_${lang}`)}
                  name={`summary_${lang}`}
                  lang={lang}
                  defaultValue={e?.summary[lang]}
                  rows={2}
                  maxLength={500}
                  className={cn(inputClass, 'resize-y')}
                />
              </Field>
              <Field label={`Description (${name})`} htmlFor={f(`description_${lang}`)}>
                <textarea
                  id={f(`description_${lang}`)}
                  name={`description_${lang}`}
                  lang={lang}
                  defaultValue={e?.description?.[lang]}
                  rows={4}
                  className={cn(inputClass, 'resize-y')}
                />
              </Field>
              <Field label={`Location (${name})`} htmlFor={f(`location_${lang}`)}>
                <input
                  id={f(`location_${lang}`)}
                  name={`location_${lang}`}
                  lang={lang}
                  defaultValue={e?.location?.[lang]}
                  maxLength={300}
                  className={inputClass}
                />
              </Field>
            </div>
          ))}
        </TranslationsSection>

        <fieldset>
          <legend className="text-sand-800 text-sm font-semibold">When</legend>
          <p className="text-sand-500 mt-0.5 text-xs">India time (IST).</p>
          <div className="mt-1 grid gap-4 sm:grid-cols-2">
            <Field label="Starts *" htmlFor={f('starts_at')} error={fieldErrors.startsAt}>
              <input
                id={f('starts_at')}
                name="starts_at"
                type="datetime-local"
                required
                defaultValue={isoToIndiaInput(e?.startsAt)}
                className={inputClass}
                {...invalid('startsAt', 'starts_at')}
              />
            </Field>
            <Field label="Ends" htmlFor={f('ends_at')} error={fieldErrors.endsAt} hint="Optional.">
              <input
                id={f('ends_at')}
                name="ends_at"
                type="datetime-local"
                defaultValue={isoToIndiaInput(e?.endsAt)}
                className={inputClass}
                {...invalid('endsAt', 'ends_at')}
              />
            </Field>
          </div>
        </fieldset>

        <Field
          label="Image link"
          htmlFor={f('image_url')}
          error={fieldErrors.imageUrl}
          hint="Optional. A full link to a photo, starting with https://"
        >
          <input
            id={f('image_url')}
            name="image_url"
            type="url"
            inputMode="url"
            placeholder="https://"
            defaultValue={e?.imageUrl}
            maxLength={2000}
            className={inputClass}
            {...invalid('imageUrl', 'image_url')}
          />
        </Field>

        <Field label="Status" htmlFor={f('status')}>
          <select
            id={f('status')}
            name="status"
            defaultValue={e?.status ?? 'draft'}
            className={inputClass}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <FormError message={formError} />
      </div>

      <FormFooter
        saving={saving}
        submitLabel={e ? 'Save changes' : 'Add event'}
        onCancel={onCancel}
      />
    </form>
  );
}
