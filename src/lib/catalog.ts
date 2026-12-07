import type {
  MaterialFilterCategory,
  MaterialItem,
  ProcessStage,
  SiteImageSlotDefinition,
  WhyChooseUsItem,
} from '../types';

export type {
  MaterialFilterCategory,
  MaterialItem,
  ProcessStage,
  SiteImageSlotDefinition,
  WhyChooseUsItem,
};

export const BUSINESS_INFO = {
  companyName: 'Sanduwara Lanka',
  legalName: 'Sanduwara Lanka (PVT) LTD',
  shortName: 'Sanduwara Lanka',
  tagline: 'Natural Resources. Greater Value.',
  subTagline:
    "Collecting and preparing coconut husks from Sri Lanka's coconut-growing regions to supply natural coconut husks and coconut husk chips for commercial buyers.",
  addressLine1: 'Senanayaka Janapadaya, Kallanchiya, Rasnayakapura',
  district: 'Nikawaratiya',
  country: 'Sri Lanka',
  fullAddress: 'Senanayaka Janapadaya, Kallanchiya, Rasnayakapura, Nikawaratiya',
  regionDescription: "Sri Lanka's Coconut-Growing Regions",
  primaryPhoneDisplay: '+94 78 949 5130',
  primaryPhoneRaw: '+94789495130',
  primaryWhatsApp: '94773555007',
  whatsappDisplay: '+94 77 355 5007',
  primaryEmail: 'Cnishamal@gmail.com',
  phones: [
    {
      display: '+94 78 949 5130',
      raw: '+94789495130',
      whatsapp: '94773555007',
      label: 'Primary Contact',
    },
    {
      display: '+94 77 355 5007',
      raw: '+94773555007',
      whatsapp: '94773555007',
      label: 'WhatsApp Direct',
    },
  ],
  email: 'Cnishamal@gmail.com',
  secondaryEmail: 'Cnishamal@gmail.com',
  businessHours: 'Monday – Saturday · 8:00 AM – 5:30 PM (Sri Lanka Standard Time)',
  coordinates: {
    lat: 7.7506757,
    lng: 80.0084763,
  },
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=7.7506757,80.0084763&t=k&z=16&ie=UTF8&iwloc=&output=embed',
  googleMapsDirectUrl:
    "https://www.google.com/maps/place/7%C2%B045'02.4%22N+80%C2%B000'30.5%22E/@7.7506757,80.0059014,959m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d7.7506757!4d80.0084763?hl=en&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
} as const;

export const SITE_IMAGES = {
  heroHusks: '/assets/images/bright_hero_husks_1796530132682.jpg',
  huskChips: '/assets/images/bright_husk_chips_1796530136257.jpg',
  plantationBanner: '/assets/images/bright_plantation_banner_1796530140043.jpg',
  supplyBales: '/assets/images/bright_supply_bales_1796530175815.jpg',
  preparationYard: '/assets/images/bright_preparation_yard_1796530176877.jpg',
} as const;

export const SITE_IMAGE_SLOTS: SiteImageSlotDefinition[] = [
  {
    slotId: 'home_hero_slide_1',
    page: 'Home',
    section: 'Section 1 · Hero Banner',
    title: 'Home Hero Main Photograph',
    description: 'Main full-bleed / right-side hero photograph at the top of the Home page.',
    recommendedRatio: '16:10 Landscape (1600×1000)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "SRI LANKAN COCONUT RAW MATERIALS|From Coconut Husks to Valuable Natural Materials.|We collect and process coconut husks from Sri Lanka's coconut-growing regions, supplying quality coconut husks and coconut husk chips to businesses across the island and beyond.|Request a Quotation",
    contentLabel: 'Hero Text (Kicker | Headline | Description | Primary CTA)',
    contentHint: 'Update the hero eyebrow, main headline, subtitle, and button label.',
  },
  {
    slotId: 'home_hero_slide_2',
    page: 'Home',
    section: 'Section 3 · Discover Our Core Range (Card 1)',
    title: 'Core Range Card 01 · Coconut Husks',
    description: 'First product card photograph in the "Discover Our Core Range" grid on the Home page.',
    recommendedRatio: '3:4 Portrait / 4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      '01|Coconut Husks|Natural coconut husks collected from Sri Lankan coconut plantations, suitable for various agricultural and industrial applications.|Learn More',
    contentLabel: 'Card 01 Text (Number | Title | Description | Link Label)',
    contentHint: 'Update the label and summary for the first Core Range card.',
  },
  {
    slotId: 'home_why_choose_main',
    page: 'Home',
    section: 'Section 3 · Discover Our Core Range (Card 2)',
    title: 'Core Range Card 02 · Coconut Husk Chips',
    description: 'Elevated middle card photograph in the "Discover Our Core Range" grid on the Home page.',
    recommendedRatio: '3:4 Portrait / 4:3 Landscape (1000×1200)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      '02|Coconut Husk Chips|Processed coconut husks supplied as chips for agricultural applications, growing media, horticulture, and related industries.|Learn More',
    contentLabel: 'Card 02 Text (Number | Title | Description | Link Label)',
    contentHint: 'Update the label and summary for the second Core Range card.',
  },
  {
    slotId: 'home_process_step_3',
    page: 'Home',
    section: 'Section 3 (Card 3) & Section 5 (04 Dispatch)',
    title: 'Bulk Baled Supply & Dispatch Photo',
    description: 'Third card ("Bulk Baled Supply") in Discover Our Core Range and "04 · Bulk Bale Dispatch" in Our Process on the Home page.',
    recommendedRatio: '3:4 or 4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Supply|Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    contentLabel: 'Supply Step Text (Title | Description)',
    contentHint: 'Update the supply & dispatch title and summary.',
  },
  {
    slotId: 'home_process_step_4',
    page: 'Home',
    section: 'Section 4 · Why Choose Us ("Nature’s Best")',
    title: 'Why Choose Us · Feature Photo',
    description: 'Organic-framed feature photograph in the blue "Why Choose Us? / Nature’s Best. Our Promise." section on the Home page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "WHY CHOOSE US?|Nature's Best. Our Promise.|We are committed to supplying clean, plantation-sourced coconut raw materials with honest grading and reliable coordination.",
    contentLabel: 'Section Text (Kicker | Headline | Description)',
    contentHint: 'Update the Why Choose Us kicker, headline, and paragraph.',
  },
  {
    slotId: 'home_process_step_1',
    page: 'Home',
    section: 'Section 5 · Our Process Mosaic (01 Collection)',
    title: 'Process Mosaic 01 · Plantation Collection',
    description: 'Top-left square card in the 2×2 "Crafted Process, Dependable Supply" photo grid on the Home page.',
    recommendedRatio: '4:3 Landscape (800×600)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "Collection|Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.",
    contentLabel: 'Step 01 Text (Title | Description)',
    contentHint: 'Update the title and description for Process Step 01.',
  },
  {
    slotId: 'home_process_step_2',
    page: 'Home',
    section: 'Section 5 · Our Process Mosaic (02 Preparation)',
    title: 'Process Mosaic 02 · Open-Yard Preparation',
    description: 'Top-right square card in the 2×2 "Crafted Process, Dependable Supply" photo grid on the Home page.',
    recommendedRatio: '4:3 Landscape (800×600)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Preparation|Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    contentLabel: 'Step 02 Text (Title | Description)',
    contentHint: 'Update the title and description for Process Step 02.',
  },
  {
    slotId: 'home_why_choose_secondary_1',
    page: 'Home',
    section: 'Bottom CTA Banner (All Pages)',
    title: 'Bottom CTA Plantation Banner',
    description: 'Coconut plantation background image inside the dark green "Let’s Source Something Better Together" banner across all pages.',
    recommendedRatio: '21:9 Wide Banner (1920×700)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      "Looking for a Dependable Coconut Raw-Material Supplier?|Tell us what you need. We'll help you understand product availability, quantities, and pricing.",
    contentLabel: 'CTA Banner Text (Headline | Subheadline)',
    contentHint: 'Update the bottom CTA banner headline and subtitle.',
  },
  {
    slotId: 'products_hero_banner',
    page: 'Products',
    section: 'Products Page · Header Banner',
    title: 'Products & Materials Banner Image',
    description: 'Reference banner image for the Products & Materials page.',
    recommendedRatio: '16:9 Landscape (1600×900)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      'OUR MATERIALS|Natural Materials. Multiple Possibilities.|Discover coconut-based raw materials collected and supplied for businesses across Sri Lanka and beyond.',
    contentLabel: 'Banner Text (Eyebrow | Headline | Description)',
    contentHint: 'Update the Products page eyebrow, headline, and subtitle.',
  },
  {
    slotId: 'about_hero_feature',
    page: 'About',
    section: 'About Us · Story Feature Photo',
    title: 'About Page Plantation Showcase',
    description: 'Featured organic photograph in the story section on the About Us page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "ABOUT SANDUWARA LANKA|Rooted in Nature. Built on Reliability.|We connect Sri Lanka's coconut-growing regions with businesses that depend on quality natural raw materials.|Sri Lanka's Coconut-Growing Regions",
    contentLabel: 'Story Text (Eyebrow | Headline | Lead Paragraph | Image Caption)',
    contentHint: 'Update the About Us story section copy and image caption.',
  },
  {
    slotId: 'about_resource_1',
    page: 'About',
    section: 'About · Resource Utilization (Step 01)',
    title: '01 · Coconut Husk Thumbnail',
    description: 'First circular thumbnail in the Resource Utilization section on the About Us page.',
    recommendedRatio: '1:1 Square / 16:10 (800×500)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Coconut Husk|Collected directly from local Sri Lankan plantations',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Update the card title and description.',
  },
  {
    slotId: 'about_resource_2',
    page: 'About',
    section: 'Home Process Mosaic 03 & About Resource 02',
    title: '03 · Cut Husk Chips Photo',
    description: 'Bottom-left card ("03 · Cut Husk Chips") in Home Process Mosaic and second thumbnail on About Us.',
    recommendedRatio: '4:3 Landscape (800×600)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      'Coconut Husk Chips|Sorted, cut, and sun-dried into usable natural raw materials',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Update the card title and description.',
  },
  {
    slotId: 'about_resource_3',
    page: 'About',
    section: 'About · Resource Utilization (Step 03)',
    title: '03 · Agricultural & Horticultural Thumbnail',
    description: 'Third circular thumbnail in the Resource Utilization section on the About Us page.',
    recommendedRatio: '1:1 Square / 16:10 (800×500)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Agricultural & Horticultural Applications|Supporting nurseries, growing media, and commercial use',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Update the card title and description.',
  },
  {
    slotId: 'process_stage_1',
    page: 'Process',
    section: 'Our Process Page · Stage 01',
    title: 'Stage 01 · Collection Photo',
    description: 'Large showcase image for Stage 01 (Collection) on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "Collection|Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.|We work directly with coconut plantations and local collection networks across Sri Lanka's coconut-growing belt to gather matured coconut husks suited for bulk supply and chip preparation.|Direct collection from Sri Lankan coconut plantations*Selection of matured husks from regional harvest lots*Reliable intake aligned with seasonal harvest cycles",
    contentLabel: 'Stage 01 Text (Title | Subtitle | Description | Bullets)',
    contentHint: 'Separate bullet items with "*".',
  },
  {
    slotId: 'process_stage_2',
    page: 'Process',
    section: 'Our Process Page · Stage 02',
    title: 'Stage 02 · Preparation Photo',
    description: 'Large showcase image for Stage 02 (Preparation) on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Preparation|Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.|Raw coconut husks are sorted, seasoned, and processed into uniform coconut husk chips in open sun-drying yards to meet practical commercial requirements.|Careful sorting and cleaning of raw materials*Natural open-yard sun drying and moisture preparation*Separation into sorted coconut husks and uniform husk chips',
    contentLabel: 'Stage 02 Text (Title | Subtitle | Description | Bullets)',
    contentHint: 'Separate bullet items with "*".',
  },
  {
    slotId: 'process_stage_3',
    page: 'Process',
    section: 'Our Process Page · Stage 03',
    title: 'Stage 03 · Supply Photo',
    description: 'Large showcase image for Stage 03 (Supply) on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Supply|Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.|Once materials are prepared and inspected, we coordinate directly with commercial buyers on quotation terms, order quantities, baling or bagging formats, and transport dispatch.|Clear quotations based on current availability and volume*Flexible packing in bales, bulk bags, or loose loads*Direct communication from inquiry through dispatch',
    contentLabel: 'Stage 03 Text (Title | Subtitle | Description | Bullets)',
    contentHint: 'Separate bullet items with "*".',
  },
];

export const MATERIALS: MaterialItem[] = [
  {
    id: 'coconut-husks',
    slug: 'coconut-husks',
    name: 'Coconut Husks',
    category: '01 · Primary Raw Material',
    filterCategory: 'Coconut Husks',
    shortTagline:
      'Natural coconut husks collected from Sri Lankan coconut plantations, suitable for various agricultural and commercial applications.',
    description:
      "Collected from matured coconut harvests across Sri Lanka's coconut-growing regions, our raw coconut husks are sorted for shell integrity, natural maturity, and clean handling. Ideal for husk chip production, agricultural mulching, and bulk commercial buyers.",
    keyCharacteristics: [
      'Matured brown coconut husks with strong natural structure',
      'Sorted from Sri Lankan coconut plantations to reduce field debris',
      'Available in bulk loads or custom sorted lots',
      'Dependable sourcing from regional coconut estates',
    ],
    commonApplications: [
      'Processing into coconut husk chips and horticultural growing media',
      'Agricultural mulching, moisture retention, and soil drainage',
      'Bulk commercial and plantation feedstock supply',
    ],
    supplyFormat: 'Loose bulk loads or bundled plantation lots',
    MOQ: 'Flexible quantities subject to seasonal availability',
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Natural coconut husks collected from Sri Lankan coconut plantations',
    photoVariant: 'husks',
    highlightBadge: '01 · Natural Husks',
  },
  {
    id: 'coconut-husk-chips',
    slug: 'coconut-husk-chips',
    name: 'Coconut Husk Chips',
    category: '02 · Cut Husk Media & Mulch',
    filterCategory: 'Chips & Mulch',
    shortTagline:
      'Processed coconut husks supplied as chips for agricultural applications, growing media, horticulture, and related industries.',
    description:
      'Cut from matured coconut husks into uniform, angular chips and sun-dried on elevated drying tables, our coconut husk chips provide lasting root aeration and moisture retention for commercial nurseries, orchid growers, and potting substrate blenders.',
    keyCharacteristics: [
      'Uniformly cut coconut husk pieces with clean edges',
      'Balances moisture retention with essential root-zone air pockets',
      'Slow-degrading 100% natural and renewable organic medium',
      'Sun-dried and screened prior to packing',
    ],
    commonApplications: [
      'Orchid, anthurium, and tropical floriculture growing media',
      'Horticultural substrate blending and greenhouse cultivation',
      'Moisture-retaining agricultural mulch and soil conditioning',
    ],
    supplyFormat: 'Bulk bags or custom commercial quantities',
    MOQ: 'Subject to seasonal availability and collection capacity',
    image: SITE_IMAGES.huskChips,
    imageAlt: 'Processed coconut husk chips drying on bamboo tables',
    photoVariant: 'chips',
    highlightBadge: '02 · Husk Chips',
  },
];

export const WHY_CHOOSE_US: WhyChooseUsItem[] = [
  {
    title: 'Direct Sourcing',
    description:
      'Direct sourcing from Sri Lankan coconut-growing regions for a dependable supply of natural materials.',
    icon: 'plantation',
  },
  {
    title: 'Natural Materials',
    description:
      'Natural raw materials suitable for relevant agricultural and commercial applications.',
    icon: 'grading',
  },
  {
    title: 'Flexible Supply',
    description:
      'Flexible supply quantities subject to seasonal availability and collection capacity.',
    icon: 'dispatch',
  },
  {
    title: 'Direct Communication',
    description:
      'Clear communication for product inquiries, quotations, and supply arrangements.',
    icon: 'partnership',
  },
];

export const CONTACT_INFO = {
  email: BUSINESS_INFO.email,
  phoneDisplay: BUSINESS_INFO.primaryPhoneDisplay,
  phoneHref: `tel:${BUSINESS_INFO.primaryPhoneRaw}`,
  whatsappDisplay: BUSINESS_INFO.whatsappDisplay,
  whatsappUrl: `https://wa.me/${BUSINESS_INFO.primaryWhatsApp}?text=${encodeURIComponent(
    'Hello Sanduwara Lanka, I would like to inquire about coconut raw materials.'
  )}`,
  location: BUSINESS_INFO.fullAddress,
  locationShort: `${BUSINESS_INFO.district}, ${BUSINESS_INFO.country}`,
  businessHours: BUSINESS_INFO.businessHours,
} as const;

export const HERO_HIGHLIGHTS: Array<{
  icon: 'sprout' | 'shield' | 'truck' | 'chat' | 'diamond' | 'cube';
  label: string;
}> = [
  { icon: 'sprout', label: 'Sustainable & Natural' },
  { icon: 'shield', label: 'Direct Sourcing' },
  { icon: 'truck', label: 'Island-Wide Delivery' },
];

export const FEATURE_STRIP_ITEMS: Array<{
  icon: 'sprout' | 'diamond' | 'truck' | 'chat';
  title: string;
  description: string;
}> = [
  {
    icon: 'sprout',
    title: 'Direct Sourcing',
    description: "Responsible collection from Sri Lanka's coconut belt.",
  },
  {
    icon: 'diamond',
    title: 'Quality Grading',
    description: 'Sorted, cleaned, and sun-cured in open preparation yards.',
  },
  {
    icon: 'truck',
    title: 'Flexible Supply',
    description: 'Reliable bulk loads, compressed bales, and bagged orders.',
  },
  {
    icon: 'chat',
    title: 'Dedicated Support',
    description: 'Direct communication on availability and quotations.',
  },
];

export const WHY_CHOOSE_ITEMS: Array<{
  icon: 'sprout' | 'diamond' | 'cube' | 'chat';
  title: string;
  description: string;
}> = [
  {
    icon: 'sprout',
    title: 'Direct Sourcing',
    description:
      'Direct sourcing from Sri Lankan coconut-growing regions for a dependable supply of natural materials.',
  },
  {
    icon: 'diamond',
    title: 'Natural Materials',
    description:
      'Natural raw materials suitable for relevant agricultural and commercial applications.',
  },
  {
    icon: 'cube',
    title: 'Flexible Supply',
    description:
      'Flexible supply quantities subject to seasonal availability and collection capacity.',
  },
  {
    icon: 'chat',
    title: 'Direct Communication',
    description:
      'Clear communication for product inquiries, quotations, and supply arrangements.',
  },
];

export const WHY_PROMISE_CHECKLIST: string[] = [
  'Clean & Durable Natural Materials',
  'Sustainable Plantation Sourcing',
  'Direct B2B Service & Support',
];

export const WHY_METRICS: Array<{
  icon: 'sprout' | 'layers' | 'truck';
  value: string;
  label: string;
}> = [
  {
    icon: 'sprout',
    value: 'Kurunegala',
    label: 'Coconut Triangle Hub',
  },
  {
    icon: 'layers',
    value: '2 Core',
    label: 'Natural Material Lines',
  },
  {
    icon: 'truck',
    value: 'Island-Wide',
    label: 'Bulk Supply Coverage',
  },
];

export const BUYER_TESTIMONIALS: Array<{
  quote: string;
  author: string;
  role: string;
}> = [
  {
    quote:
      'Sanduwara Lanka delivers consistent husk grading and honest drying timelines before dispatch. Having a direct contact in Kurunegala makes scheduling regular loads effortless.',
    author: 'Commercial Nursery Partner',
    role: 'Horticultural Substrate Procurement · Sri Lanka',
  },
  {
    quote:
      'The coconut husk chips arrive uniformly cut, well-screened, and at the moisture condition we agreed on. Their team understands what commercial growers require.',
    author: 'Horticultural Media Buyer',
    role: 'Greenhouse & Nursery Operations · Western Province',
  },
  {
    quote:
      'When sourcing bulk husk chips for growing media, clarity on lead times and packing matters most. They respond promptly on WhatsApp and supply as discussed.',
    author: 'Agricultural Export Coordinator',
    role: 'Bulk Consolidation & Trade · Colombo',
  },
];

export const PROCESS_STEPS: ProcessStage[] = [
  {
    step: '01',
    stepNumber: '01',
    title: 'Collection',
    subtitle:
      "Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.",
    description:
      "Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.",
    detail:
      "We collect matured coconut husks directly from plantations and local harvest networks across Sri Lanka's coconut-growing regions, ensuring steady access to quality raw material.",
    highlights: [
      'Direct collection from Sri Lankan coconut plantations',
      'Selection of matured husks from regional harvest lots',
      'Reliable intake aligned with seasonal harvest cycles',
    ],
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Coconut husks collected at plantation yard in Sri Lanka',
  },
  {
    step: '02',
    stepNumber: '02',
    title: 'Preparation',
    subtitle:
      'Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    description:
      'Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    detail:
      'Collected husks are sorted, cleaned, and processed into cut coconut husk chips in open sun-drying preparation yards according to customer specifications.',
    highlights: [
      'Careful sorting and cleaning of raw materials',
      'Natural open-yard sun drying and moisture preparation',
      'Sorting into matured coconut husks and uniform husk chips',
    ],
    image: SITE_IMAGES.preparationYard,
    imageAlt:
      'Workers sorting and sun-drying coconut materials in preparation yard',
  },
  {
    step: '03',
    stepNumber: '03',
    title: 'Supply',
    subtitle:
      'Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    description:
      'Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    detail:
      'Prepared materials are bundled, baled, or packed for commercial buyers. We provide clear quotations covering current availability, quantities, pricing, and delivery arrangements.',
    highlights: [
      'Clear quotations based on current availability and volume',
      'Flexible packing in bales, bulk bags, or loose loads',
      'Direct communication from inquiry through dispatch',
    ],
    image: SITE_IMAGES.supplyBales,
    imageAlt: 'Baled coconut materials stacked for commercial supply',
  },
];

export const RESOURCE_UTILIZATION_FLOW: Array<{
  title: string;
  subtitle: string;
  image: string;
}> = [
  {
    title: 'Coconut Husk',
    subtitle: 'Collected directly from local Sri Lankan plantations',
    image: SITE_IMAGES.heroHusks,
  },
  {
    title: 'Coconut Husk Chips',
    subtitle: 'Sorted, cut, and sun-dried into usable natural raw materials',
    image: SITE_IMAGES.huskChips,
  },
  {
    title: 'Agricultural & Horticultural Applications',
    subtitle: 'Supporting nurseries, growing media, and commercial use',
    image: SITE_IMAGES.preparationYard,
  },
];

export const SUSTAINABILITY_SEQUENCE = [
  {
    step: '01',
    title: 'Coconut Husk',
    detail: 'Collected directly from local Sri Lankan plantations',
    image: SITE_IMAGES.heroHusks,
  },
  {
    step: '02',
    title: 'Coconut Husk Chips',
    detail: 'Sorted, cut, and sun-dried into usable natural raw materials',
    image: SITE_IMAGES.huskChips,
  },
  {
    step: '03',
    title: 'Agricultural & Horticultural Applications',
    detail: 'Supporting nurseries, growing media, and commercial use',
    image: SITE_IMAGES.preparationYard,
  },
] as const;
