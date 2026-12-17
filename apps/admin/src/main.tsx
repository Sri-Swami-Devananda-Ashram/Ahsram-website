import '@ashram/ui/fonts';
import './app.css';

import { I18nProvider } from '@ashram/i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './router';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

// The admin interface is English-only for now; content it edits is multilingual (LocalizedText).
createRoot(root).render(
  <StrictMode>
    <I18nProvider locale="en">
      <RouterProvider router={router} />
    </I18nProvider>
  </StrictMode>,
);
