import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

/**
 * Public site routes – Version 1 scope (six pages, plus the Plan a Visit form).
 *
 * - Daily programme timings are part of "Events & Programs".
 * - Donate is intentionally NOT included until payment integration and
 *   donation requirements are ready (types and gateway interface already exist).
 *
 * Future languages: English stays at the root ("/about"); Hindi and Telugu
 * will be added as prefixed copies of the same pages ("/hi/about",
 * "/te/about") – see docs/architecture.md → Internationalisation.
 */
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
