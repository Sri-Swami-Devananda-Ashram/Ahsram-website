import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { ComingSoon } from '../components/ComingSoon';
import { pageMeta } from '../config/site';

export const meta = () => {
  const m = getMessages(DEFAULT_LOCALE);
  return pageMeta(m.pages.gallery, m.seo.gallery);
};

/** Version 1 page – design to be shared for review after the homepage. */
export default function GalleryPage() {
  const { m } = useI18n();
  return <ComingSoon title={m.pages.gallery} />;
}
