import type { GalleryPhotoInput } from '@ashram/data';
import type { GalleryPhoto } from '@ashram/types';
import { cn } from '@ashram/ui';
import { useId, useState, type FormEvent } from 'react';
import { formText, inputClass, optionalLocalized } from '../../lib/formValues';
import { Field, FormError, FormFooter, TranslationsSection } from '../form';

export function PhotoForm({
  photo,
  onSubmit,
  onCancel,
}: {
  photo: GalleryPhoto;
  onSubmit: (input: GalleryPhotoInput) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const hasTranslations = Boolean(photo.caption?.hi || photo.caption?.te);

  async function handleSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const formEl = ev.currentTarget;
    const form = new FormData(formEl);

    const caption = optionalLocalized(
      formText(form, 'caption_en'),
      formText(form, 'caption_hi'),
      formText(form, 'caption_te'),
    );
    setFormError(null);
    if (caption && !caption.en) {
      setCaptionError('Please add the English caption, or clear the translations.');
      (formEl.elements.namedItem('caption_en') as HTMLElement | null)?.focus();
      return;
    }
    setCaptionError(null);

    setSaving(true);
    try {
      await onSubmit({ caption, publishApproved: form.get('publish_approved') === 'on' });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the photo.');
      setSaving(false);
    }
  }

  const f = (name: string) => `${id}-${name}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
        <img
          src={photo.imageUrl}
          alt=""
          className="bg-sand-100 mx-auto max-h-56 rounded-lg object-contain"
        />

        <Field
          label="Caption (English)"
          htmlFor={f('caption_en')}
          error={captionError ?? undefined}
          hint="Optional. Shown under the photo on the website."
        >
          <textarea
            id={f('caption_en')}
            name="caption_en"
            defaultValue={photo.caption?.en}
            rows={2}
            maxLength={500}
            className={cn(inputClass, 'resize-y')}
            {...(captionError
              ? { 'aria-invalid': true as const, 'aria-describedby': `${f('caption_en')}-error` }
              : {})}
          />
        </Field>

        <TranslationsSection open={hasTranslations}>
          {(
            [
              ['hi', 'Hindi'],
              ['te', 'Telugu'],
            ] as const
          ).map(([lang, name]) => (
            <Field key={lang} label={`Caption (${name})`} htmlFor={f(`caption_${lang}`)}>
              <textarea
                id={f(`caption_${lang}`)}
                name={`caption_${lang}`}
                lang={lang}
                defaultValue={photo.caption?.[lang]}
                rows={2}
                maxLength={500}
                className={cn(inputClass, 'resize-y')}
              />
            </Field>
          ))}
        </TranslationsSection>

        <div className="border-sand-200 rounded-xl border px-4 py-3">
          <label className="text-sand-900 flex cursor-pointer items-start gap-3 font-semibold">
            <input
              type="checkbox"
              name="publish_approved"
              defaultChecked={photo.publishApproved}
              className="accent-primary-700 mt-0.5 size-5 shrink-0"
              aria-describedby={f('approved-hint')}
            />
            The Ashram has given permission to publish this photo
          </label>
          <p id={f('approved-hint')} className="text-sand-600 mt-1.5 pl-8 text-sm">
            Visitors see a photo only when this is ticked and the album is published. Only ticked
            photos can be the album cover.
          </p>
        </div>

        <FormError message={formError} />
      </div>

      <FormFooter saving={saving} submitLabel="Save changes" onCancel={onCancel} />
    </form>
  );
}
