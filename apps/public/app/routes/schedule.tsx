import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { ComingSoon } from '../components/ComingSoon';
import { pageMeta } from '../config/site';

export const meta = () => pageMeta(getMessages(DEFAULT_LOCALE).nav.schedule);

/** Planned for a future prototype version. */
export default function SchedulePage() {
  const { m } = useI18n();
  return <ComingSoon title={m.nav.schedule} />;
}
