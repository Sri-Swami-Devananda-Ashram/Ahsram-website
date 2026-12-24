import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { Button, Card, Container, Icon, cn } from '@ashram/ui';
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  VISIT_FIELDS,
  VISIT_LIMITS,
  VISIT_PURPOSES,
  type VisitField,
  isoDate,
  validateVisitRequest,
  visitDateRange,
} from '../../api/_lib/visit-request.js';
import { PageHero } from '../components/PageHero';
import { pageMeta } from '../config/site';

export const meta = () => {
  const m = getMessages(DEFAULT_LOCALE);
  return pageMeta(m.pages.planVisit, m.seo.planVisit);
};

/** Serverless function in apps/public/api/plan-visit.js. */
const ENDPOINT = '/api/plan-visit';

const inputClass =
  'mt-1.5 block w-full rounded-xl border border-sand-300 bg-white px-4 py-3 text-base text-sand-900 placeholder:text-sand-400 focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/15 aria-invalid:border-secondary-700';

type Status = 'idle' | 'sending' | 'sent';

const noSubscribe = () => () => {};

/** Today in the visitor's own time zone; the server allows a day of slack either way. */
function localDateRange() {
  return visitDateRange(isoDate());
}

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const { m } = useI18n();
  const p = m.planVisit;
  return (
    <div>
      <label htmlFor={id} className="text-sand-800 font-semibold">
        {label}{' '}
        {required ? (
          <span className="text-secondary-700" aria-hidden="true">
            {p.required}
          </span>
        ) : (
          <span className="text-sand-500 text-sm font-normal">{p.optional}</span>
        )}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sand-600 mt-0.5 text-sm">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="text-secondary-700 mt-1.5 flex gap-1.5 text-sm">
          <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function PlanVisitPage() {
  const { m } = useI18n();
  const p = m.planVisit;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<VisitField[]>([]);
  const [sendFailed, setSendFailed] = useState(false);
  // Pages are pre-rendered at build time, so the date limits come from the browser only.
  const today = useSyncExternalStore(
    noSubscribe,
    () => isoDate(),
    () => undefined,
  );
  const range = today ? visitDateRange(today) : undefined;

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  const f = (name: VisitField) => `${id}-${name}`;
  const errorFor = (name: VisitField) => (errors.includes(name) ? p.errors[name] : undefined);
  const aria = (name: VisitField, hasHint = false) => {
    const describedBy = [hasHint && `${f(name)}-hint`, errors.includes(name) && `${f(name)}-error`]
      .filter(Boolean)
      .join(' ');
    return {
      id: f(name),
      name,
      'aria-invalid': errors.includes(name) || undefined,
      'aria-describedby': describedBy || undefined,
    };
  };

  function showErrors(fields: VisitField[]) {
    const ordered = VISIT_FIELDS.filter((name) => fields.includes(name));
    setErrors(ordered);
    const first = ordered[0];
    if (first) (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    setSendFailed(false);

    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = validateVisitRequest(data, localDateRange());
    if (!result.ok) {
      showErrors(result.errors);
      return;
    }
    setErrors([]);
    setStatus('sending');

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...result.value, website: data.website ?? '' }),
      });
      if (response.ok) {
        setStatus('sent');
        return;
      }
      const body = (await response.json().catch(() => null)) as { fields?: unknown } | null;
      setStatus('idle');
      const fields = Array.isArray(body?.fields)
        ? VISIT_FIELDS.filter((name) => (body.fields as unknown[]).includes(name))
        : [];
      if (fields.length > 0) showErrors(fields);
      else setSendFailed(true);
    } catch {
      setStatus('idle');
      setSendFailed(true);
    }
  }

  function sendAnother() {
    setStatus('idle');
    setErrors([]);
    setSendFailed(false);
  }

  const sending = status === 'sending';

  return (
    <>
      <PageHero title={m.pages.planVisit} intro={<p>{p.heroIntro}</p>} />

      <section className="pb-20 sm:pb-28">
        <Container className="max-w-2xl">
          {status === 'sent' ? (
            <Card className="text-center">
              <span className="bg-primary-50 text-primary-700 mx-auto flex size-14 items-center justify-center rounded-full">
                <Icon name="check" className="size-7" />
              </span>
              <h2 ref={successRef} tabIndex={-1} className="mt-5 text-3xl focus:outline-none">
                {p.successTitle}
              </h2>
              <p className="text-sand-700 mt-3 text-lg" role="status">
                {p.successBody}
              </p>
              <Button variant="outline" className="mt-8" onClick={sendAnother}>
                {p.sendAnother}
              </Button>
            </Card>
          ) : (
            <Card>
              <h2 className="text-3xl">{p.formTitle}</h2>
              <p className="text-sand-600 mt-2 text-sm">{p.requiredNote}</p>

              <div aria-live="assertive">
                {(errors.length > 0 || sendFailed) && (
                  <p
                    role="alert"
                    className="border-secondary-700/30 bg-secondary-50 text-secondary-800 mt-6 flex gap-2 rounded-xl border px-4 py-3"
                  >
                    <Icon name="alert" className="mt-0.5 size-5 shrink-0" />
                    {sendFailed ? p.errorSend : p.errorSummary}
                  </p>
                )}
              </div>

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-6"
                aria-busy={sending}
              >
                <Field id={f('name')} label={p.name} required error={errorFor('name')}>
                  <input
                    {...aria('name')}
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={VISIT_LIMITS.nameMax}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id={f('phone')}
                  label={p.phone}
                  required
                  hint={p.phoneHint}
                  error={errorFor('phone')}
                >
                  <input
                    {...aria('phone', true)}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    maxLength={25}
                    className={inputClass}
                  />
                </Field>

                <Field id={f('email')} label={p.email} error={errorFor('email')}>
                  <input
                    {...aria('email')}
                    type="email"
                    autoComplete="email"
                    maxLength={VISIT_LIMITS.emailMax}
                    className={inputClass}
                  />
                </Field>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    id={f('visit_date')}
                    label={p.visitDate}
                    required
                    error={errorFor('visit_date')}
                  >
                    <input
                      {...aria('visit_date')}
                      type="date"
                      required
                      min={range?.min}
                      max={range?.max}
                      className={inputClass}
                    />
                  </Field>
                  <Field
                    id={f('visitors')}
                    label={p.visitors}
                    required
                    error={errorFor('visitors')}
                  >
                    <input
                      {...aria('visitors')}
                      type="number"
                      inputMode="numeric"
                      required
                      min={VISIT_LIMITS.visitorsMin}
                      max={VISIT_LIMITS.visitorsMax}
                      step={1}
                      defaultValue={1}
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field id={f('purpose')} label={p.purpose} required error={errorFor('purpose')}>
                  <select {...aria('purpose')} required defaultValue="" className={inputClass}>
                    <option value="" disabled>
                      {p.purposeChoose}
                    </option>
                    {VISIT_PURPOSES.map((purpose) => (
                      <option key={purpose} value={purpose}>
                        {p.purposes[purpose]}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id={f('message')}
                  label={p.message}
                  hint={p.messageHint}
                  error={errorFor('message')}
                >
                  <textarea
                    {...aria('message', true)}
                    rows={4}
                    maxLength={VISIT_LIMITS.messageMax}
                    className={cn(inputClass, 'resize-y')}
                  />
                </Field>

                {/* Honeypot for spam bots: hidden from people and from screen readers. */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-px w-px overflow-hidden"
                >
                  <label htmlFor={`${id}-website`}>Website</label>
                  <input
                    id={`${id}-website`}
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
                  {sending ? p.sending : p.submit}
                </Button>
              </form>
            </Card>
          )}
        </Container>
      </section>
    </>
  );
}
