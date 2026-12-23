import { Button } from '@ashram/ui';
import type { ReactNode } from 'react';
import { labelClass } from '../lib/formValues';

/**
 * Form building blocks shared by the event and schedule forms (same look as the announcement form).
 * Plain helpers (input classes, value parsing) live in lib/formValues.ts.
 */

export function Field({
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

/** Collapsible Hindi/Telugu section, open when the item already has translations. */
export function TranslationsSection({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <details open={open} className="border-sand-200 group rounded-xl border">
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
        {children}
      </div>
    </details>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="border-secondary-200 bg-secondary-50 text-secondary-800 rounded-lg border px-3.5 py-2.5 text-sm"
    >
      {message}
    </p>
  );
}

export function FormFooter({
  saving,
  submitLabel,
  onCancel,
}: {
  saving: boolean;
  submitLabel: string;
  onCancel: () => void;
}) {
  return (
    <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
      <Button variant="ghost" onClick={onCancel} disabled={saving}>
        Cancel
      </Button>
      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : submitLabel}
      </Button>
    </div>
  );
}
