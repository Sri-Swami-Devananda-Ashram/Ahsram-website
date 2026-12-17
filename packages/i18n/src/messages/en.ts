/**
 * English UI strings (interface text only – not Ashram content).
 *
 * Ashram content (history, teachings, schedules, events…) will come from the
 * database as LocalizedText. Only labels, buttons and headings live here.
 *
 * Hindi (hi.ts) and Telugu (te.ts) must later export an object that
 * `satisfies Messages`, so TypeScript reports any missing translation.
 */
export const en = {
  site: {
    name: 'Sri Devananda Ashram',
    affiliation: 'Divine Life Society',
  },
  prototype: {
    banner: 'Prototype',
    placeholderContent:
      'Placeholder content – authentic text and photographs will be provided by the Ashram.',
    placeholderLabel: 'Placeholder',
  },
  nav: {
    home: 'Home',
    about: 'About',
    schedule: 'Daily Schedule',
    events: 'Events',
    teachings: 'Teachings',
    gallery: 'Gallery',
    donate: 'Donate',
    contact: 'Visit & Contact',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to main content',
  },
  home: {
    heroEyebrow: 'Welcome',
    heroTitle: 'Sri Devananda Ashram',
    heroSubtitle: 'Introductory welcome text will be provided by the Ashram.',
    heroPrimaryCta: 'Plan your visit',
    heroSecondaryCta: 'View daily schedule',
    aboutTitle: 'About the Ashram',
    aboutBody:
      'This section will introduce the Ashram, its spiritual lineage and its mission. Authentic text to be supplied by the Ashram.',
    scheduleTitle: 'Daily Schedule',
    scheduleBody: 'Daily programme timings will appear here once provided by the Ashram.',
    eventsTitle: 'Upcoming Events',
    eventsBody: 'Festivals, retreats and special programmes will be listed here.',
    quoteTitle: 'Words of Wisdom',
    quoteBody: 'An approved quotation will be placed here.',
    learnMore: 'Learn more',
  },
  comingSoon: {
    title: 'This page is being prepared',
    body: 'This section is planned for a future prototype version. Content will be added after review by the Ashram.',
    backHome: 'Return to Home',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist or has moved.',
    backHome: 'Return to Home',
  },
  footer: {
    contactHeading: 'Contact',
    contactPlaceholder: 'Address, phone and email to be provided by the Ashram.',
    linksHeading: 'Explore',
    rights: 'All rights reserved.',
  },
};

/** Shape every locale must implement (values widened to string). */
export type Messages = typeof en;
