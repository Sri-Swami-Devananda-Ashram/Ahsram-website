import { createBrowserRouter, redirect } from 'react-router';
import { ADMIN_NAV } from './config/nav';
import { AdminLayout } from './layouts/AdminLayout';
import { data } from './lib/data';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DashboardPage, loader as dashboardLoader } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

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
    {
      id: 'admin',
      path: '/',
      loader: requireUser,
      element: <AdminLayout />,
      children: [
        { index: true, loader: dashboardLoader, element: <DashboardPage /> },
        ...ADMIN_NAV.filter((item) => item.planned).map((item) => ({
          path: item.path.slice(1),
          element: <ComingSoonPage item={item} />,
        })),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  {
    // Mounted under /admin (Vite `base`); BASE_URL is "/admin/".
    basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
  },
);
