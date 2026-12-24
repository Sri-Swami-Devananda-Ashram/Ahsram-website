
import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
  layout('components/SiteLayout.tsx', [
    index('routes/home.tsx'),
    route('about', 'routes/about.tsx'),
    route('teachings', 'routes/teachings.tsx'),
    route('events', 'routes/events.tsx'),
    route('gallery', 'routes/gallery.tsx'),
    route('contact', 'routes/contact.tsx'),
    route('plan-visit', 'routes/plan-visit.tsx'),
    route('*', 'routes/not-found.tsx'),
  ]),
] satisfies RouteConfig;
