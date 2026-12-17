import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { ComingSoon } from '../components/ComingSoon';
import { pageMeta } from '../config/site';

export const meta = () => pageMeta(getMessages(DEFAULT_LOCALE).pages.contact);

/** Version 1 page – design to be shared for review after the homepage. */
export default function ContactPage() {
  const { m } = useI18n();
  return <ComingSoon title={m.pages.contact} />;
}
