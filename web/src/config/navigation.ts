/*
  Every link in the site header and footer, in one place.

  Labels are copied exactly from the Figma file (Header 37:97, Footer 37:264).
  Internal paths approved by Ifeanyi in step 4 (18 Oct 2026). To change one,
  change it here only and every page follows.

  External links come from the Figma prototype links (read 18 Oct 2026).
*/

export interface NavLink {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  /** Used for the dropdown's id, e.g. "get-involved". */
  id: string;
  children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export function isGroup(item: NavItem): item is NavGroup {
  return 'children' in item;
}

/** Internal pages, named after the Hi-fi design pages. */
export const paths = {
  home: '/',
  about: '/about',
  programmes: '/programmes',
  gallery: '/gallery',
  blog: '/blog',
  // Figma page "Join the Movement" (its heading is "Volunteer with Us")
  volunteer: '/join-the-movement',
  // Figma page "Partner or Sponsor"
  partner: '/partner-or-sponsor',
  contact: '/contact',
  donate: '/donate',
  // Where Paystack sends donors back (PAYSTACK_CALLBACK_URL on Render)
  thankYou: '/donate/thank-you',
  paymentFailed: '/donate/payment-failed',
  contributors: '/contributors',
  privacy: '/privacy-policy',
} as const;

/** Off-site links. Only links that appear in the Figma file. */
export const externalLinks = {
  // "Volunteer With Us" button on Join the Movement (Figma 94:4248)
  volunteerForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSdbpXDuJbrMGJEiHPKb402GyS_8yeMM3oNxjU5d-rRlobGIgg/viewform',
  // "Become a Partner or Sponsor" button on Partner or Sponsor (Figma 94:4654)
  partnerForm: 'https://forms.gle/AbDFBENZBv6YzsXYA',
} as const;

/**
  Built-in contact details: from the Figma footer, location changed by the
  client (Nov 2026). The website shows these until the admin saves the
  details in Admin · Contact details (src/lib/contactDetails.ts), which
  also holds the social links (none are built in).
*/
export const contact = {
  location: 'Imo State, Nigeria',
  email: 'info@omwinitiative.org',
  emailHref: 'mailto:info@omwinitiative.org',
  phone: '+234 905 684 9780',
  phoneHref: 'tel:+2349056849780',
  // Contact page intro, under "Contact OMWI" (Figma 94:5031)
  intro: 'We want to hear from you. Send us a message and someone from our team will get back to you.',
} as const;

const getInvolvedLinks: NavLink[] = [
  { label: 'Volunteer with Us', href: paths.volunteer },
  { label: 'Partner / Sponsor', href: paths.partner },
];

/**
  Header links, in Figma order. "Home" is left out on purpose (Ifeanyi,
  18 Oct 2026): the logo already links to the home page.
*/
export const mainNav: NavItem[] = [
  { label: 'About Us', href: paths.about },
  { label: 'Programmes', href: paths.programmes },
  { label: 'Gallery', href: paths.gallery },
  { label: 'Blog', href: paths.blog },
  { label: 'Get Involved', id: 'get-involved', children: getInvolvedLinks },
  { label: 'Contact', href: paths.contact },
];

/** The header's Donate button: full label on desktop, short label on tablet and mobile. */
export const donateCta = {
  label: 'Donate Now',
  compactLabel: 'Donate',
  href: paths.donate,
} as const;

/** Footer link columns, in Figma order. */
export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Quick Links',
    links: [
      { label: 'About Us', href: paths.about },
      { label: 'Programmes', href: paths.programmes },
      { label: 'Gallery', href: paths.gallery },
      { label: 'Blog', href: paths.blog },
      { label: 'Contributors', href: paths.contributors },
    ],
  },
  {
    title: 'Get Involved',
    links: [...getInvolvedLinks, { label: 'Donate', href: paths.donate }],
  },
];

export const legalLinks: NavLink[] = [{ label: 'Privacy Policy', href: paths.privacy }];

/**
  Address of one blog post: /blog/<web address>. Posts come from the API at
  run time, so every such address is served by the one page at /blog/post
  (a rewrite in vercel.json, and in astro.config.mjs for `npm run dev`).
  Posts saved before web addresses existed use /blog/post?id=<id>.
*/
export function postHref(post: { _id: string; slug?: string }): string {
  return post.slug ? `${paths.blog}/${post.slug}` : `${paths.blog}/post?id=${encodeURIComponent(post._id)}`;
}

/** True when `href` is the page at `pathname` (ignores a trailing slash). */
export function isCurrent(href: string, pathname: string): boolean {
  const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  return clean(href) === clean(pathname);
}
