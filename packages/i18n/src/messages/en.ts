/**
 * English UI strings (interface text only – not Ashram content).
 *
 * Ashram content (history, teachings, schedules, events…) will come from the
 * database as LocalizedText. Only labels, buttons and headings live here.
 * Texts marked as placeholders describe what the Ashram will supply – they
 * must never contain invented facts.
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
    /** Second line on every image placeholder. */
    imagePending: 'Ashram-approved photograph to be added',
    /** What each image placeholder is reserved for. */
    images: {
      hero: 'Main photograph of the Ashram',
      ashram: 'Photograph of the Ashram',
      history: 'Historical photograph of the Ashram',
      milestone: 'Milestone photograph',
      gallery: 'Gallery photograph',
      galleryShort: 'Gallery photo',
      swamijiPortrait: 'Portrait of Swamiji',
      swamijiPhoto: 'Photo of Swamiji',
      guruPortrait: 'Guru portrait',
      map: 'Location map',
      mapPending: 'Map to be added once the address is confirmed',
    },
    toBeProvided: 'To be provided',
  },
  /** Short labels used in the header and footer menus. */
  nav: {
    home: 'Home',
    about: 'About',
    teachings: 'Teachings',
    events: 'Events & Programs',
    gallery: 'Gallery',
    contact: 'Contact',
    visitCta: 'Plan a Visit',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to main content',
    breadcrumb: 'Breadcrumb',
  },
  /** Full page titles. */
  pages: {
    about: 'About Ashram & Swamiji',
    teachings: 'Teachings & Spiritual Activities',
    events: 'Events & Programs',
    gallery: 'Gallery',
    contact: 'Contact',
    planVisit: 'Plan a Visit',
  },
  /**
   * Search-engine descriptions (meta description). They describe what each
   * page offers – never facts that the Ashram has not yet provided.
   */
  seo: {
    teachings:
      'Teachings, regular practices and spiritual activities of Sri Devananda Ashram – Divine Life Society.',
    events:
      'Upcoming events, festivals and programmes at Sri Devananda Ashram – Divine Life Society.',
    gallery:
      'Photographs from Sri Devananda Ashram – Divine Life Society, published with the Ashram’s approval.',
    contact:
      'Contact Sri Devananda Ashram – Divine Life Society, and find information about visiting the Ashram.',
    planVisit:
      'Let Sri Devananda Ashram – Divine Life Society know when you would like to visit, and the Ashram will get back to you.',
    notFound:
      'This page could not be found on the Sri Devananda Ashram website. Please return to the homepage.',
  },
  home: {
    heroEyebrow: 'Welcome to',
    heroSubtitle: 'A short welcome message from the Ashram will appear here.',
    heroPrimaryCta: 'Plan a Visit',
    heroSecondaryCta: 'Upcoming Programs',

    announcementLabel: 'Announcement',
    announcementText: 'Announcements published from the admin dashboard will appear here.',

    aboutEyebrow: 'About',
    aboutTitle: 'About the Ashram',
    aboutBody:
      'An introduction to the Ashram, its history and its mission will appear here, using text provided by the Ashram.',
    aboutCta: 'Read more about the Ashram',

    teachingsEyebrow: 'Teachings',
    teachingsTitle: 'Teachings & Spiritual Activities',
    teachingsDescription:
      'Teachings, regular practices and spiritual activities of the Ashram will be described here.',
    teachingsItemTitle: 'Activity name',
    teachingsItemBody: 'A short description will be provided by the Ashram.',
    teachingsCta: 'Explore teachings',

    eventsEyebrow: 'Events & Programs',
    eventsTitle: 'Events & Upcoming Programs',
    eventsDescription: 'Festivals, retreats and special programmes will be listed here.',
    eventItemTitle: 'Event name',
    eventItemBody: 'Details to be provided by the Ashram.',
    dateTbc: 'TBC',
    dailyTitle: 'Daily Programme',
    dailyBody: 'Timings to be provided by the Ashram.',
    dailyItem: 'Programme name',
    timePlaceholder: '--:--',
    eventsCta: 'All events & programs',

    swamijiEyebrow: 'Introduction to Swamiji',
    swamijiTitle: 'Swamiji',
    swamijiNameNote: 'Name and title to be provided by the Ashram',
    swamijiBody:
      'A brief introduction to Swamiji will appear here, using text provided by the Ashram.',
    swamijiQuote: 'A message or teaching of Swamiji, approved by the Ashram, will be placed here.',
    quoteAttribution: 'Swamiji',
    quoteSource: 'Name and source to be confirmed by the Ashram',
    swamijiCta: 'Read about Swamiji',

    galleryEyebrow: 'Gallery',
    galleryTitle: 'Moments from the Ashram',
    galleryDescription:
      'A selection of photographs from the Ashram. More photographs will be added as the Ashram shares them.',
    galleryCta: 'View gallery',

    visitEyebrow: 'Contact & Location',
    visitTitle: 'Visit the Ashram',
    visitBody: 'Address, visiting hours and directions will be provided by the Ashram.',
    visitCta: 'Contact the Ashram',
  },
  about: {
    heroIntro:
      'An introduction to the Ashram and to Swamiji will appear here, using text provided by the Ashram.',
    sectionNavLabel: 'On this page',
    /** Approved section order: History → Mission & Ideals → Guru Parampara → About Swamiji. */
    sections: {
      history: 'History of the Ashram',
      mission: 'Mission & Ideals',
      lineage: 'Guru Parampara',
      swamiji: 'About Swamiji',
    },

    historyEyebrow: 'History',
    historyTitle: 'History of the Ashram',
    historyBody1:
      'An account of how the Ashram began, and how it has grown, will appear here using text provided by the Ashram.',
    historyBody2:
      'Dates, names and events will only be published once they have been verified by the Ashram.',
    factsTitle: 'At a glance',
    factEstablished: 'Established',
    factLocation: 'Location',
    factAffiliation: 'Affiliation',

    timelineTitle: 'Key Moments',
    timelineDescription:
      'Milestones in the life of the Ashram will be presented here once they are confirmed by the Ashram.',
    timelineNotice:
      'Template only – no milestones have been added yet. Each entry will show a year, a title and a short description verified by the Ashram.',
    milestoneYear: 'Year to be confirmed',
    milestoneLabel: 'Milestone',
    milestoneBody: 'Title and description to be provided by the Ashram.',

    missionEyebrow: 'Mission & Ideals',
    missionTitle: 'Mission & Ideals',
    missionDescription:
      'The mission and guiding ideals of the Ashram will be stated here in the Ashram’s own words.',
    missionItems: {
      mission: 'Mission',
      vision: 'Vision',
      ideals: 'Ideals',
    },
    missionItemBody: 'Text to be provided by the Ashram.',

    swamijiEyebrow: 'About Swamiji',
    swamijiNameLabel: 'Swamiji',
    swamijiNameNote: 'Name and title to be provided by the Ashram',
    swamijiBioTitle: 'Life & Spiritual Journey',
    swamijiBio1:
      'A biography of Swamiji will appear here, using text provided and approved by the Ashram.',
    swamijiBio2:
      'Further paragraphs can describe Swamiji’s service and teachings. No details will be published without the Ashram’s confirmation.',
    swamijiQuote: 'A message or teaching of Swamiji, approved by the Ashram, will be placed here.',

    lineageEyebrow: 'Spiritual Lineage',
    lineageTitle: 'Guru Parampara',
    lineageDescription:
      'The spiritual lineage of the Ashram will be shown here exactly as provided by the Ashram.',
    lineageName: 'Name to be provided',
    lineageRole: 'Relationship to be provided',
    lineageNotice:
      'Layout preview only – the names, order and number of entries will follow the lineage provided by the Ashram.',
    affiliationTitle: 'Divine Life Society',
    affiliationBody:
      'The relationship of the Ashram with the Divine Life Society will be described here, using text provided by the Ashram.',

    closingTitle: 'Visit the Ashram',
    closingBody: 'Information about visiting the Ashram will be available on the Contact page.',
    closingPrimary: 'Plan a Visit',
    closingSecondary: 'Explore Teachings',
  },
  comingSoon: {
    title: 'This page is being prepared',
    body: 'The design of this page will be shared for review next. Content will be added once provided by the Ashram.',
    backHome: 'Return to Home',
  },
  planVisit: {
    heroIntro:
      'Let the Ashram know when you would like to come. Someone from the Ashram will contact you to confirm your visit.',
    formTitle: 'Your visit',
    requiredNote: 'Fields marked * are required.',
    required: '*',
    optional: '(optional)',
    name: 'Your name',
    phone: 'Phone number',
    phoneHint: 'With country code if you are outside India, e.g. +44 7700 900123.',
    email: 'Email',
    visitDate: 'Date of visit',
    visitors: 'Number of visitors',
    purpose: 'Purpose of visit',
    purposeChoose: 'Please choose…',
    purposes: {
      darshan: 'Darshan',
      satsang: 'Satsang',
      event: 'Event or festival',
      stay: 'Stay at the Ashram',
      other: 'Other',
    },
    message: 'Message',
    messageHint: 'Anything the Ashram should know, such as arrival time or special needs.',
    submit: 'Send request',
    sending: 'Sending…',
    errorSummary: 'Please check the highlighted fields.',
    errorSend: 'Your request could not be sent. Please try again in a moment.',
    errors: {
      name: 'Please enter your name.',
      phone: 'Please enter a valid phone number (10 to 15 digits).',
      email: 'Please enter a valid email address.',
      visit_date: 'Please choose a date from today up to 180 days ahead.',
      visitors: 'Please enter between 1 and 100 visitors.',
      purpose: 'Please choose the purpose of your visit.',
      message: 'Please keep the message under 1000 characters.',
    },
    successTitle: 'Thank you',
    successBody:
      'Your request has been sent. Someone from the Ashram will contact you to confirm your visit.',
    sendAnother: 'Send another request',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist or has moved.',
    backHome: 'Return to Home',
  },
  location: {
    eyebrow: 'Location',
    title: 'How to Reach the Ashram',
    addressHeading: 'Address',
    mapsListing: 'Listed on Google Maps as',
    directionsCta: 'Get Directions',
    newTab: '(opens in a new tab)',
    mapTitle: 'Map showing the location of the Ashram',
  },
  footer: {
    contactHeading: 'Contact',
    locationHeading: 'Location',
    contactPlaceholder: 'Phone and email details will be updated soon.',
    linksHeading: 'Explore',
    rights: 'All rights reserved.',
  },
};

/** Shape every locale must implement (values widened to string). */
export type Messages = typeof en;
