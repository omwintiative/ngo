/*
  Contact details the admin edits (Admin · Contact details,
  GET /api/contact-details). Pages are built with the details in
  src/config/navigation.ts; once the admin has saved, the saved details
  replace them in the browser.

  Elements opt in with data-contact="phone" | "email" | "location" | "intro"
  (phone and email links get their href too). The Contact page's social
  links sit in [data-contact-social], one [data-social="<network>"] item
  each, hidden until the admin adds that link. The footer, which is on every
  page, runs showSavedContactDetails() once.
*/
import { getSaved, hideWhileLoading } from './api';

/** The networks the admin can link to: the social icons in the Figma file. */
export const socialNetworks = [
  { key: 'facebook', label: 'Facebook', example: 'https://www.facebook.com/…' },
  { key: 'instagram', label: 'Instagram', example: 'https://www.instagram.com/…' },
  { key: 'linkedin', label: 'LinkedIn', example: 'https://www.linkedin.com/company/…' },
  { key: 'whatsapp', label: 'WhatsApp', example: 'https://wa.me/…' },
] as const;

export type SocialKey = (typeof socialNetworks)[number]['key'];

export interface ContactDetails {
  phone: string;
  email: string;
  location: string;
  intro: string;
  social: Record<SocialKey, string>;
  updatedAt?: string;
}

type Field = 'phone' | 'email' | 'location' | 'intro';

/** "tel:+2349056849780" for "+234 905 684 9780". */
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export function showSavedContactDetails(): void {
  const fields = [...document.querySelectorAll<HTMLElement>('[data-contact]')];
  const social = document.querySelector<HTMLElement>('[data-contact-social]');

  const loading = getSaved<ContactDetails>('/contact-details').then((details) => {
    if (!details) return;
    for (const el of fields) {
      const field = el.dataset.contact as Field;
      el.textContent = details[field];
      if (el instanceof HTMLAnchorElement) {
        el.href = field === 'phone' ? phoneHref(details.phone) : `mailto:${details.email}`;
      }
    }
    if (!social) return;
    let shown = 0;
    social.querySelectorAll<HTMLElement>('[data-social]').forEach((item) => {
      const url = details.social[item.dataset.social as SocialKey] ?? '';
      // The API only saves https links; checked again because it goes into href.
      const ok = url.startsWith('https://');
      item.hidden = !ok;
      if (ok) {
        item.querySelector('a')!.href = url;
        shown += 1;
      }
    });
    social.hidden = shown === 0;
  });

  hideWhileLoading(fields, loading);
}
