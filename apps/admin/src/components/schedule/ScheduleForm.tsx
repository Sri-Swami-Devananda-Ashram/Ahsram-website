import { TIME_PATTERN, type ScheduleEntryInput } from '@ashram/data';
import type { PublishStatus, ScheduleEntry } from '@ashram/types';
import { cn } from '@ashram/ui';
import { useId, useState, type FormEvent } from 'react';
import {
  formText,
  inputClass,
  labelClass,
  localized,
  optionalLocalized,
} from '../../lib/formValues';
import { DAY_NAMES } from '../../lib/scheduleFormat';
import { Field, FormError, FormFooter, TranslationsSection } from '../form';

const STATUS_OPTIONS: { value: PublishStatus; label: string }[] = [
  { value: 'draft', label: 'Draft – not shown on the website' },
  { value: 'published', label: 'Published – shown on the website' },
  { value: 'archived', label: 'Archived – kept for reference, not shown' },
];

/** Monday first, as the week is usually read; values stay 0 = Sunday. */
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

type FieldKey = 'title' | 'description' | 'startTime' | 'endTime' | 'sortOrder';
type FieldErrors = Partial<Record<FieldKey, string>>;

const FOCUS_ORDER: [FieldKey, string][] = [
  ['title', 'title_en'],
  ['description', 'description_en'],
  ['startTime', 'start_time'],
  ['endTime', 'end_time'],
  ['sortOrder', 'sort_order'],
];

export function ScheduleForm({
  entry,
  defaultSortOrder,
  onSubmit,
  onCancel,
}: {
  /** null = new entry. */
  entry: ScheduleEntry | null;
  /** Order suggested for a new entry (after the last one). */
  defaultSortOrder: number;
  onSubmit: (input: ScheduleEntryInput) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const s = entry;
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const hasTranslations = Boolean(
    s && (s.title.hi || s.title.te || s.description?.hi || s.description?.te),
  );

  async function handleSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const formEl = ev.currentTarget;
    const form = new FormData(formEl);
    const errors: FieldErrors = {};

    const titleEn = formText(form, 'title_en');
    if (!titleEn) errors.title = 'Please enter an English title.';

    const description = optionalLocalized(
      formText(form, 'description_en'),
      formText(form, 'description_hi'),
      formText(form, 'description_te'),
    );
    if (description && !description.en) {
      errors.description = 'Please add the English description, or clear the translations.';
    }

    // Some browsers send seconds ("06:30:00"); keep "HH:mm".
    const startTime = formText(form, 'start_time').slice(0, 5);
    const endTime = formText(form, 'end_time').slice(0, 5);
    if (!startTime) errors.startTime = 'Please enter the start time.';
    else if (!TIME_PATTERN.test(startTime)) errors.startTime = 'Please enter a valid time.';
    if (endTime && !TIME_PATTERN.test(endTime)) errors.endTime = 'Please enter a valid time.';
    else if (endTime && startTime && endTime <= startTime) {
      errors.endTime = 'The end time must be after the start time.';
    }

    const orderText = formText(form, 'sort_order');
    const sortOrder = orderText === '' ? 0 : Number(orderText);
    if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 1_000_000) {
      errors.sortOrder = 'Please enter a whole number.';
    }

    const daysOfWeek = form
      .getAll('days')
      .map(Number)
      .sort((a, b) => a - b);

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) {
      const name = FOCUS_ORDER.find(([key]) => errors[key])?.[1];
      if (name) (formEl.elements.namedItem(name) as HTMLElement | null)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: localized(titleEn, formText(form, 'title_hi'), formText(form, 'title_te')),
        description,
        startTime,
        endTime: endTime || null,
        daysOfWeek,
        sortOrder,
        status: form.get('status') as PublishStatus,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the programme.');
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
        <Field
          label="Title (English) *"
          htmlFor={f('title_en')}
          error={fieldErrors.title}
          hint="For example: Morning aarti"
        >
          <input
            id={f('title_en')}
            name="title_en"
            defaultValue={s?.title.en}
            required
            maxLength={200}
            className={inputClass}
            {...invalid('title', 'title_en')}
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
            defaultValue={s?.description?.en}
            rows={3}
            className={cn(inputClass, 'resize-y')}
            {...invalid('description', 'description_en')}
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
                  defaultValue={s?.title[lang]}
                  maxLength={200}
                  className={inputClass}
                />
              </Field>
              <Field label={`Description (${name})`} htmlFor={f(`description_${lang}`)}>
                <textarea
                  id={f(`description_${lang}`)}
                  name={`description_${lang}`}
                  lang={lang}
                  defaultValue={s?.description?.[lang]}
                  rows={3}
                  className={cn(inputClass, 'resize-y')}
                />
              </Field>
            </div>
          ))}
        </TranslationsSection>

        <fieldset>
          <legend className={labelClass}>Time</legend>
          <p className="text-sand-500 mt-0.5 text-xs">India time (IST).</p>
          <div className="mt-1 grid grid-cols-2 gap-4">
            <Field label="Starts *" htmlFor={f('start_time')} error={fieldErrors.startTime}>
              <input
                id={f('start_time')}
                name="start_time"
                type="time"
                required
                defaultValue={s?.startTime}
                className={inputClass}
                {...invalid('startTime', 'start_time')}
              />
            </Field>
            <Field
              label="Ends"
              htmlFor={f('end_time')}
              error={fieldErrors.endTime}
              hint="Optional."
            >
              <input
                id={f('end_time')}
                name="end_time"
                type="time"
                defaultValue={s?.endTime}
                className={inputClass}
                {...invalid('endTime', 'end_time')}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className={labelClass}>Days</legend>
          <p className="text-sand-500 mt-0.5 text-xs">Leave all unticked for every day.</p>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {DAY_ORDER.map((d) => {
              const day = DAY_NAMES[d]!;
              return (
                <label
                  key={d}
                  className="border-sand-300 text-sand-800 has-checked:border-primary-600 has-checked:bg-primary-50 has-checked:text-primary-800 has-focus-visible:ring-primary-600/30 flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold select-none has-focus-visible:ring-2"
                >
                  <input
                    type="checkbox"
                    name="days"
                    value={d}
                    defaultChecked={s?.daysOfWeek.includes(d)}
                    className="accent-primary-700 size-4"
                  />
                  <span aria-hidden="true">{day.short}</span>
                  <span className="sr-only">{day.long}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <Field
            label="Order"
            htmlFor={f('sort_order')}
            error={fieldErrors.sortOrder}
            hint="Lower numbers are listed first."
          >
            <input
              id={f('sort_order')}
              name="sort_order"
              type="number"
              inputMode="numeric"
              step={1}
              defaultValue={s?.sortOrder ?? defaultSortOrder}
              className={inputClass}
              {...invalid('sortOrder', 'sort_order')}
            />
          </Field>

          <Field label="Status" htmlFor={f('status')}>
            <select
              id={f('status')}
              name="status"
              defaultValue={s?.status ?? 'draft'}
              className={inputClass}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <FormError message={formError} />
      </div>

      <FormFooter
        saving={saving}
        submitLabel={s ? 'Save changes' : 'Add programme'}
        onCancel={onCancel}
      />
    </form>
  );
}
