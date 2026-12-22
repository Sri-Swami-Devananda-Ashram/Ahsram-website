import { Icon, cn } from '@ashram/ui';
import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Modal built on the native <dialog>: the browser traps focus, handles Escape
 * and restores focus on close. Children mount only while open, so forms start fresh.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  /** Called on Escape or the close button. Ignore it to keep the dialog open. */
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // Let the parent decide (e.g. keep open while saving).
        e.preventDefault();
        onClose();
      }}
      className={cn(
        'border-sand-200 backdrop:bg-secondary-950/50 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg flex-col rounded-2xl border bg-white p-0 shadow-xl backdrop:backdrop-blur-[2px] open:flex',
        className,
      )}
    >
      {open && (
        <>
          <div className="border-sand-200 flex items-center justify-between gap-4 border-b px-5 py-4 sm:px-6">
            <h2 id={titleId} className="text-xl sm:text-2xl">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-sand-600 hover:bg-sand-100 hover:text-secondary-900 -mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-lg"
            >
              <Icon name="close" />
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
