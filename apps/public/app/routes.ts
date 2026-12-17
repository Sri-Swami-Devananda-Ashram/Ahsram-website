import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

/**
 * Public site routes.
 *
 * Future languages: English stays at the root ("/about"); Hindi and Telugu
 * will be added as prefixed copies of the same pages ("/hi/about",
 * "/te/about") – see docs/architecture.md → Internationalisation.
 */
export default [
  layout('components/SiteLayout.tsx', [
    index('routes/home.tsx'),
    route('about', 'routes/about.tsx'),
    route('schedule', 'routes/schedule.tsx'),
    route('events', 'routes/events.tsx'),
    route('teachings', 'routes/teachings.tsx'),
    route('gallery', 'routes/gallery.tsx'),
    route('donate', 'routes/donate.tsx'),
    route('contact', 'routes/contact.tsx'),
    route('*', 'routes/not-found.tsx'),
  ]),
] satisfies RouteConfig;
