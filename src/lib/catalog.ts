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
    "Collecting and preparing coconut husks from Sri Lanka's coconut-growing regions to supply natural coconut husks, coir fibre, and husk chips for commercial buyers.",
  addressLine1: 'Kospelawaththa, Ihala Kospela, Dambadeniya',
  district: 'Kurunegala',
  country: 'Sri Lanka',
  fullAddress: 'Kospelawaththa, Ihala Kospela, Dambadeniya, Kurunegala, Sri Lanka',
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
    lat: 7.3679,
    lng: 80.1489,
  },
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Dambadeniya,%20Kurunegala,%20Sri%20Lanka&t=&z=12&ie=UTF8&iwloc=&output=embed',
  googleMapsDirectUrl:
    'https://www.google.com/maps/search/?api=1&query=Kospelawaththa,+Ihala+Kospela,+Dambadeniya,+Kurunegala,+Sri+Lanka',
} as const;

export const SITE_IMAGES = {
  heroHusks: '/assets/images/bright_hero_husks_1796530132682.jpg',
  coirFibre: '/assets/images/bright_coir_fibre_1796530134782.jpg',
  huskChips: '/assets/images/bright_husk_chips_1796530136257.jpg',
  plantationBanner: '/assets/images/bright_plantation_banner_1796530140043.jpg',
  supplyBales: '/assets/images/bright_supply_bales_1796530175815.jpg',
  preparationYard: '/assets/images/bright_preparation_yard_1796530176877.jpg',
} as const;

export const SITE_IMAGE_SLOTS: SiteImageSlotDefinition[] = [
  {
    slotId: 'home_hero_slide_1',
    page: 'Home',
    section: 'Hero Section · Main Banner',
    title: 'Sri Lankan Coconut Husks Hero Photo',
    description: 'Curved organic hero photograph on the right side of the Home page.',
    recommendedRatio: '16:10 Landscape (1600×1000)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "SRI LANKAN COCONUT RAW MATERIALS|From Coconut Husks to Valuable Natural Materials.|We collect and process coconut husks from Sri Lanka's coconut-growing regions, supplying quality coconut coir fibre, husks, and husk chips to businesses across the island and beyond.|Request a Quotation",
    contentLabel: 'Hero Text (Kicker | Headline | Description | Primary CTA)',
    contentHint: 'Separate 4 parts using "|": Kicker | Main Headline | Description | Button Text',
  },
  {
    slotId: 'home_hero_slide_2',
    page: 'Home',
    section: 'Our Materials · 01 Coconut Husks',
    title: '01 · Coconut Husks Feature Photo',
    description: 'First large organic-framed material photo in the "Our Materials" section.',
    recommendedRatio: '16:10 Landscape (1200×750)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      '01|Coconut Husks|Natural coconut husks collected from Sri Lankan coconut plantations, suitable for various agricultural and industrial applications.|Learn More',
    contentLabel: 'Material 01 Text (Number | Title | Description | Link Label)',
    contentHint: 'Separate 4 parts using "|": Number | Title | Description | Link Label',
  },
  {
    slotId: 'home_hero_slide_3',
    page: 'Home',
    section: 'Our Materials · 02 Coconut Coir Fibre',
    title: '02 · Coconut Coir Fibre Feature Photo',
    description: 'Second organic-framed material photo in the "Our Materials" section.',
    recommendedRatio: '4:3 Landscape (1000×750)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      '02|Coconut Coir Fibre|Natural coir fibres extracted from coconut husks, suitable for fibre processing, rope production, and horticultural applications.|Learn More',
    contentLabel: 'Material 02 Text (Number | Title | Description | Link Label)',
    contentHint: 'Separate 4 parts using "|": Number | Title | Description | Link Label',
  },
  {
    slotId: 'home_why_choose_main',
    page: 'Home',
    section: 'Our Materials · 03 Coconut Husk Chips',
    title: '03 · Coconut Husk Chips Feature Photo',
    description: 'Third organic-framed material photo in the "Our Materials" section.',
    recommendedRatio: '4:3 Landscape (1000×750)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      '03|Coconut Husk Chips|Processed coconut husks supplied as chips for agricultural applications, growing media, horticulture, and related industries.|Learn More',
    contentLabel: 'Material 03 Text (Number | Title | Description | Link Label)',
    contentHint: 'Separate 4 parts using "|": Number | Title | Description | Link Label',
  },
  {
    slotId: 'home_process_step_1',
    page: 'Home',
    section: 'Our Process · 01 Collection',
    title: 'Step 01 · Collection Photo',
    description: 'First card in the 3-step "From Coconut Plantation to Your Business" section.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "Collection|Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.",
    contentLabel: 'Step 01 Text (Title | Description)',
    contentHint: 'Separate Title and Description with "|"',
  },
  {
    slotId: 'home_process_step_2',
    page: 'Home',
    section: 'Our Process · 02 Preparation',
    title: 'Step 02 · Preparation Photo',
    description: 'Second card in the 3-step "From Coconut Plantation to Your Business" section.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Preparation|Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.',
    contentLabel: 'Step 02 Text (Title | Description)',
    contentHint: 'Separate Title and Description with "|"',
  },
  {
    slotId: 'home_process_step_3',
    page: 'Home',
    section: 'Our Process · 03 Supply',
    title: 'Step 03 · Supply Photo',
    description: 'Third card in the 3-step "From Coconut Plantation to Your Business" section.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Supply|Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.',
    contentLabel: 'Step 03 Text (Title | Description)',
    contentHint: 'Separate Title and Description with "|"',
  },
  {
    slotId: 'home_process_step_4',
    page: 'Home',
    section: 'Resource Utilization · Feature Photo',
    title: 'Making More of Nature’s Resources Photo',
    description: 'Organic framed photograph on the left side of the "Resource Utilization" section.',
    recommendedRatio: '4:3 Landscape (1000×750)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      "RESOURCE UTILIZATION|Making More of Nature's Resources.|Coconut husks and coir are valuable natural materials. Through responsible collection and appropriate processing, these resources can support agricultural, horticultural, and industrial applications.",
    contentLabel: 'Section Text (Kicker | Headline | Description)',
    contentHint: 'Separate 3 parts with "|": Kicker | Headline | Description',
  },
  {
    slotId: 'home_why_choose_secondary_1',
    page: 'Home',
    section: 'CTA Banner · Plantation Backdrop',
    title: 'Bottom CTA Plantation Banner',
    description: 'Full-width coconut plantation background image for the bottom Call-to-Action banner.',
    recommendedRatio: '21:9 Wide Banner (1920×700)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      "Looking for a Dependable Coconut Raw-Material Supplier?|Tell us what you need. We'll help you understand product availability, quantities, and pricing.",
    contentLabel: 'CTA Banner Text (Headline | Subheadline)',
    contentHint: 'Separate Headline and Subheadline with "|"',
  },
  {
    slotId: 'products_hero_banner',
    page: 'Products',
    section: 'Products Page · Header Banner',
    title: 'Products & Materials Hero Image',
    description: 'Header image on the Products page.',
    recommendedRatio: '16:9 Landscape (1600×900)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      'OUR MATERIALS|Natural Materials. Multiple Possibilities.|Discover coconut-based raw materials collected and supplied for businesses across Sri Lanka and beyond.',
    contentLabel: 'Banner Text (Eyebrow | Headline | Description)',
    contentHint: 'Separate 3 parts using "|": Eyebrow | Main Headline | Subtitle Description',
  },
  {
    slotId: 'about_hero_feature',
    page: 'About',
    section: 'About Us · Hero Feature Photo',
    title: 'About Page Plantation Showcase',
    description: 'Featured organic photograph on the right side of the About Us hero section.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      "ABOUT SANDUWARA LANKA|Rooted in Nature. Built on Reliability.|We connect Sri Lanka's coconut-growing regions with businesses that depend on quality natural raw materials.|Sri Lanka's Coconut-Growing Regions",
    contentLabel: 'Hero Text (Eyebrow | Headline | Lead Paragraph | Image Caption)',
    contentHint: 'Separate 4 parts using "|": Eyebrow | Headline | Lead Paragraph | Photo Caption',
  },
  {
    slotId: 'about_resource_1',
    page: 'About',
    section: 'Resource Utilization · Step 01',
    title: '01 · Coconut Husk',
    description: 'First circular thumbnail and card in the Resource Utilization sequence.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Coconut Husk|Collected directly from local Sri Lankan plantations',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'about_resource_2',
    page: 'About',
    section: 'Resource Utilization · Step 02',
    title: '02 · Coir Fibre / Husk Chips',
    description: 'Second circular thumbnail and card in the Resource Utilization sequence.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      'Coir Fibre / Husk Chips|Sorted and prepared into usable natural raw materials',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'about_resource_3',
    page: 'About',
    section: 'Resource Utilization · Step 03',
    title: '03 · Agricultural & Industrial Applications',
    description: 'Third circular thumbnail and card in the Resource Utilization sequence.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      'Agricultural & Industrial Applications|Supporting horticulture, fibre processing, and commercial use',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'process_stage_1',
    page: 'Process',
    section: 'Our Process · Stage 01',
    title: 'Stage 01 · Collection',
    description: 'Large showcase image for Stage 01 on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      "Collection|Coconut husks are collected from relevant local sources in Sri Lanka's coconut-growing regions.|We work directly with coconut plantations and local collection networks across Sri Lanka's coconut-growing belt to gather matured coconut husks suited for fibre extraction and chip preparation.|Direct collection from Sri Lankan coconut plantations*Selection of matured husks from regional harvest lots*Reliable intake aligned with seasonal harvest cycles",
    contentLabel: 'Stage 01 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
  {
    slotId: 'process_stage_2',
    page: 'Process',
    section: 'Our Process · Stage 02',
    title: 'Stage 02 · Preparation',
    description: 'Large showcase image for Stage 02 on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Preparation|Materials are sorted, cleaned, and prepared according to the actual services offered and customer requirements.|Raw coconut husks are sorted, seasoned, and processed into clean coir fibre and uniform coconut husk chips in open sun-drying yards to meet practical commercial requirements.|Careful sorting and cleaning of raw materials*Natural open-yard sun drying and moisture preparation*Separation into coconut husks, coir fibre, and husk chips',
    contentLabel: 'Stage 02 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
  {
    slotId: 'process_stage_3',
    page: 'Process',
    section: 'Our Process · Stage 03',
    title: 'Stage 03 · Supply',
    description: 'Large showcase image for Stage 03 on the Our Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Supply|Customers receive quotations based on product availability, quantities, pricing, and delivery arrangements.|Once materials are prepared and inspected, we coordinate directly with commercial buyers on quotation terms, order quantities, baling or bagging formats, and transport dispatch.|Clear quotations based on current availability and volume*Flexible packing in bales, bulk bags, or loose loads*Direct communication from inquiry through dispatch',
    contentLabel: 'Stage 03 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
];

export const MATERIALS: MaterialItem[] = [
  {
    id: 'coconut-husks',
    slug: 'coconut-husks',
    name: 'Coconut Husks',
    category: '01 · Primary Raw Material',
    filterCategory: 'Coconut Husk & Fibre',
    shortTagline:
      'Natural coconut husks collected from Sri Lankan coconut plantations, suitable for various agricultural and industrial applications.',
    description:
      "Collected from matured coconut harvests across Sri Lanka's coconut-growing regions, our raw coconut husks are sorted for shell integrity, fibre density, and clean handling. Ideal for coir fibre extraction mills, husk chip production, and agricultural buyers.",
    keyCharacteristics: [
      'Matured brown coconut husks with strong natural fibre content',
      'Sorted from Sri Lankan coconut plantations to reduce field debris',
      'Available in bulk loads or custom sorted lots',
      'Dependable sourcing from regional coconut estates',
    ],
    commonApplications: [
      'Feedstock for coir fibre extraction and defibering mills',
      'Processing into coconut husk chips and horticultural media',
      'Agricultural mulching, drainage, and biomass uses',
    ],
    supplyFormat: 'Loose bulk loads or bundled plantation lots',
    MOQ: 'Flexible quantities subject to seasonal availability',
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Natural coconut husks collected from Sri Lankan coconut plantations',
    photoVariant: 'husks',
    highlightBadge: '01 · Natural Husks',
  },
  {
    id: 'coconut-coir-fibre',
    slug: 'coconut-coir-fibre',
    name: 'Coconut Coir Fibre',
    category: '02 · Extracted Natural Fibre',
    filterCategory: 'Coconut Husk & Fibre',
    shortTagline:
      'Natural coir fibres extracted from coconut husks, suitable for fibre processing, rope production, and horticultural applications.',
    description:
      'Extracted from seasoned coconut husks and naturally sun-dried in open preparation yards, our coconut coir fibre offers high tensile strength, natural resilience, and clean grading for commercial fibre processors and manufacturers.',
    keyCharacteristics: [
      'Golden-brown natural coir fibres sun-cured for moisture stability',
      'Cleaned and sorted to minimize excess dust and short impurities',
      'Durable, resilient natural structure resistant to dampness',
      'Prepared for industrial, agricultural, and horticultural buyers',
    ],
    commonApplications: [
      'Twine, rope, mat, and brush manufacturing',
      'Mattress fibre, upholstery padding, and twisted coir products',
      'Horticultural liners, erosion control, and soil stabilization',
    ],
    supplyFormat: 'Bundled coir fibre or compressed strapped bales',
    MOQ: 'Flexible supply quantities based on buyer inquiry',
    image: SITE_IMAGES.coirFibre,
    imageAlt: 'Natural coir fibres drying on wooden racks in Sri Lanka',
    photoVariant: 'fibre',
    highlightBadge: '02 · Coir Fibre',
  },
  {
    id: 'coconut-husk-chips',
    slug: 'coconut-husk-chips',
    name: 'Coconut Husk Chips',
    category: '03 · Cut Husk Media & Mulch',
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
    highlightBadge: '03 · Husk Chips',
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
      'Natural raw materials suitable for relevant agricultural and industrial applications.',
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
      'Natural raw materials suitable for relevant agricultural and industrial applications.',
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
    value: '3 Core',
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
      'The golden coir fibre bundles arrive clean, well-sorted, and at the moisture condition we agreed on. Their team understands what processing mills require.',
    author: 'Coir Twine & Fibre Buyer',
    role: 'Industrial Fibre Processing · Western Province',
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
      'Collected husks are sorted, cleaned, and processed into natural coir fibre and cut husk chips in open sun-drying preparation yards according to customer specifications.',
    highlights: [
      'Careful sorting and cleaning of raw materials',
      'Natural open-yard sun drying and moisture preparation',
      'Separation into coconut husks, coir fibre, and husk chips',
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
    imageAlt: 'Baled coconut coir fibre stacked for commercial supply',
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
    title: 'Coir Fibre / Husk Chips',
    subtitle: 'Sorted and prepared into usable natural raw materials',
    image: SITE_IMAGES.coirFibre,
  },
  {
    title: 'Agricultural & Industrial Applications',
    subtitle: 'Supporting horticulture, fibre processing, and commercial use',
    image: SITE_IMAGES.huskChips,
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
    title: 'Coir Fibre / Husk Chips',
    detail: 'Sorted and prepared into usable natural raw materials',
    image: SITE_IMAGES.coirFibre,
  },
  {
    step: '03',
    title: 'Agricultural & Industrial Applications',
    detail: 'Supporting horticulture, fibre processing, and commercial use',
    image: SITE_IMAGES.huskChips,
  },
] as const;
