import { buttonClasses } from '@ashram/ui';
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-accent-500 font-serif text-6xl">404</p>
      <h1 className="mt-3 text-3xl">Page not found</h1>
      <Link to="/" className={buttonClasses('outline', 'md', 'mt-8')}>
        Back to Overview
      </Link>
    </div>
  );
}
