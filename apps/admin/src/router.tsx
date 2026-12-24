import { createBrowserRouter, redirect } from 'react-router';
import { ADMIN_NAV } from './config/nav';
import { AdminLayout } from './layouts/AdminLayout';
import { data } from './lib/data';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DashboardPage, loader as dashboardLoader } from './pages/DashboardPage';
import { EventsPage } from './pages/EventsPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { GalleryPage } from './pages/GalleryPage';
import { LoginPage } from './pages/LoginPage';
import { MessagesPage } from './pages/MessagesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ResetPasswordPage, loader as resetPasswordLoader } from './pages/ResetPasswordPage';
import { VisitRequestsPage } from './pages/VisitRequestsPage';

/** Every route under the admin layout requires a signed-in user. */
async function requireUser() {
  const user = await data.auth.getCurrentUser();
  if (!user) throw redirect('/login');
  return { user };
}

export const router = createBrowserRouter(
  [
    {
      path: '/login',
      loader: async () => ((await data.auth.getCurrentUser()) ? redirect('/') : null),
      element: <LoginPage />,
    },
    // Password pages sit outside the protected layout.
    { path: '/forgot-password', element: <ForgotPasswordPage /> },
    {
      path: '/reset-password',
      loader: resetPasswordLoader,
      element: <ResetPasswordPage />,
    },
    {
      id: 'admin',
      path: '/',
      loader: requireUser,
      element: <AdminLayout />,
      children: [
        { index: true, loader: dashboardLoader, element: <DashboardPage /> },
        { path: 'events', element: <EventsPage /> },
        { path: 'gallery', element: <GalleryPage /> },
        { path: 'messages', element: <MessagesPage /> },
        { path: 'visits', element: <VisitRequestsPage /> },
        ...ADMIN_NAV.filter((item) => item.planned).map((item) => ({
          path: item.path.slice(1),
          element: <ComingSoonPage item={item} />,
        })),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  {
    // Follows Vite `base`. The admin is served at the root of its own address,
    // so BASE_URL is "/" and the basename is empty.
    basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
  },
);
