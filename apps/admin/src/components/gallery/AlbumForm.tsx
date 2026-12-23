import type { GalleryAlbumInput } from '@ashram/data';
import type { GalleryAlbum } from '@ashram/types';
import { cn } from '@ashram/ui';
import { useId, useState, type FormEvent } from 'react';
import { formText, inputClass, localized, optionalLocalized } from '../../lib/formValues';
import { Field, FormError, FormFooter, TranslationsSection } from '../form';

export type AlbumFormValues = Pick<GalleryAlbumInput, 'title' | 'description'>;

type FieldKey = 'title' | 'description';
type FieldErrors = Partial<Record<FieldKey, string>>;

const FOCUS_ORDER: [FieldKey, string][] = [
  ['title', 'title_en'],
  ['description', 'description_en'],
];

/**
 * Title and description only. Status is changed with the Publish / Unpublish / Archive
 * buttons, so publishing always goes through the "no approved photos" check.
 */
export function AlbumForm({
  album,
  onSubmit,
  onCancel,
}: {
  /** null = new album. */
  album: GalleryAlbum | null;
  onSubmit: (values: AlbumFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const a = album;
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const hasTranslations = Boolean(
    a && (a.title.hi || a.title.te || a.description?.hi || a.description?.te),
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
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the album.');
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
          hint="For example: Guru Purnima 2027"
        >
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

        <Field
          label="Description (English)"
          htmlFor={f('description_en')}
          error={fieldErrors.description}
          hint="Optional. A sentence or two about the occasion."
        >
          <textarea
            id={f('description_en')}
            name="description_en"
            defaultValue={a?.description?.en}
            rows={3}
            maxLength={2000}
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
                  defaultValue={a?.title[lang]}
                  maxLength={200}
                  className={inputClass}
                />
              </Field>
              <Field label={`Description (${name})`} htmlFor={f(`description_${lang}`)}>
                <textarea
                  id={f(`description_${lang}`)}
                  name={`description_${lang}`}
                  lang={lang}
                  defaultValue={a?.description?.[lang]}
                  rows={3}
                  maxLength={2000}
                  className={cn(inputClass, 'resize-y')}
                />
              </Field>
            </div>
          ))}
        </TranslationsSection>

        {!a && (
          <p className="text-sand-600 text-sm">
            New albums start as drafts, hidden from visitors. Upload photos, then publish the album
            when it is ready.
          </p>
        )}

        <FormError message={formError} />
      </div>

      <FormFooter
        saving={saving}
        submitLabel={a ? 'Save changes' : 'Add album'}
        onCancel={onCancel}
      />
    </form>
  );
}
