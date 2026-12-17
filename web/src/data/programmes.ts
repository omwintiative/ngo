/*
  The four programmes, used by the Programmes page index and sections.
  Names and copy from the client (Nov 2026; M.A.M.A. and Nurture Her Flow
  updated Dec 2026), replacing the five areas in Figma (Programmes 93:2438). The photos are stand-ins and do not show each
  programme.
*/
import type { ImageMetadata } from 'astro';
import maternalIcon from '../assets/icons/feature-maternal.svg';
import newbornIcon from '../assets/icons/feature-newborn.svg';
import menstrualIcon from '../assets/icons/feature-menstrual.svg';
import accessIcon from '../assets/icons/feature-access.svg';
import maternalPhoto from '../assets/photos/stock-programme-maternal.jpg';
import newbornPhoto from '../assets/photos/stock-programme-newborn.jpg';
import menstrualPhoto from '../assets/photos/stock-programme-menstrual.jpg';
import accessPhoto from '../assets/photos/stock-programme-access.jpg';

export interface Programme {
  /** Section id, so the index can link to it. */
  id: string;
  number: string;
  title: string;
  /** Full name of an acronym, shown under the title. */
  fullName?: string;
  tagline?: string;
  text: string;
  icon: ImageMetadata;
  photo: ImageMetadata;
  photoAlt: string;
  fade: 'left' | 'top';
}

export const programmes: Programme[] = [
  {
    id: 'safe-birth-project',
    number: '01',
    title: 'Safe Birth Project',
    tagline: 'Equipping Primary Healthcare Centers to Promote Safe Birthing',
    text: 'Postpartum hemorrhage remains a leading cause of maternal mortality, yet it is preventable with the right supplies on hand. The Safe Birth Project strengthens frontline Primary Healthcare Centers (PHCs) by supplying specialized emergency Postpartum Hemorrhage (PPH) kits, medical equipment and medical supplies.',
    icon: maternalIcon,
    photo: maternalPhoto,
    photoAlt: 'Women sitting in a circle outdoors, holding hands',
    fade: 'left',
  },
  {
    id: 'mama-initiative',
    number: '02',
    title: 'M.A.M.A. Initiative',
    fullName: 'Maternal Advocacy and Maternity Aid Initiative',
    text: 'The M.A.M.A. Initiative is a community-based partnership with primary healthcare centres, designed to promote antenatal clinic attendance, strengthen maternal health education, and support maternal well-being. Through visits on designated antenatal clinic days, OMWI works alongside midwives to provide supplementary educational materials, reinforce essential health teachings, and care bags containing practical essentials to support mothers during their recovery after childbirth.',
    icon: accessIcon,
    photo: accessPhoto,
    photoAlt: 'Three health workers sitting together, reviewing notes and a laptop',
    fade: 'top',
  },
  {
    id: 'nurture-her-flow',
    number: '03',
    title: 'Nurture Her Flow',
    tagline: 'Eradicating Period Poverty and Promoting Menstrual Equity',
    text: 'Lack of access to sanitary products and widespread menstrual taboos force millions of young women to compromise their health or miss school entirely. The Nurture Her Flow initiative breaks down these barriers through community-driven literacy and direct resource distribution. We host engaging, culturally sensitive menstrual health workshops in schools and communities, while distributing Dignity Packs filled with disposable sanitary pads and hygiene essentials so girls can manage their cycles with dignity and confidence.',
    icon: menstrualIcon,
    photo: menstrualPhoto,
    photoAlt: 'A smiling woman sitting on a sofa between a younger woman and a man',
    fade: 'left',
  },
  {
    id: 'nest-initiative',
    number: '04',
    title: 'The Nest Initiative',
    tagline: 'Empowering Parents with Essential Newborn Care Skills',
    text: 'Navigating the first few weeks of a baby’s life can be overwhelming for new parents. The Nest Initiative delivers practical, hands-on workshops designed for both mothers and fathers to master essential newborn care. Through interactive guidance on safe sleep, infant hygiene, breastfeeding support, and cord care, we equip parents with practical tips and confidence. Each session provides families with the knowledge, techniques, and starter care supplies needed to ensure their baby gets a safe, healthy start in life.',
    icon: newbornIcon,
    photo: newbornPhoto,
    photoAlt: 'A mother and her young child looking at a baby in a cot',
    fade: 'top',
  },
];
