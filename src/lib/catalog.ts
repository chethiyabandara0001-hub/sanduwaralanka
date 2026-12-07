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
  companyName: 'Sanduwara Lanka (PVT) LTD',
  shortName: 'Sanduwara Lanka',
  tagline: 'Natural Coconut Husk, Coir & Plantation Raw Materials from Sri Lanka',
  subTagline:
    'Rooted in the coconut-growing belt of Kurunegala, supplying dependable coconut husk, coir fibre, coco pith, and raw materials for local and international buyers.',
  addressLine1: 'Kospelawaththa,ihala kospela,Dambadeniya',
  district: 'Kurunegala',
  country: 'Sri Lanka',
  fullAddress: 'Kospelawaththa,ihala kospela,Dambadeniya, Kurunegala, Sri Lanka',
  regionDescription: "Sri Lanka's North Western Coconut Triangle",
  phones: [
    {
      display: '+94 77 328 5728',
      raw: '+94773285728',
      whatsapp: '94773285728',
      label: 'Primary Sales & WhatsApp',
    },
    {
      display: '+94 71 612 7299',
      raw: '+94716127299',
      whatsapp: '94716127299',
      label: 'Operations & Direct Line',
    },
  ],
  email: 'sanduwaralanka@gmail.com',
  businessHours: 'Monday – Saturday · 8:00 AM – 5:30 PM (Sri Lanka Standard Time, GMT+5:30)',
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
    section: 'Hero Carousel · Slide 1',
    title: 'Raw Coconut Husks Hero Banner',
    description: 'First full-screen hero slide on the Home page showcasing raw coconut husks.',
    recommendedRatio: '16:9 Landscape (1920×1080)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Raw Coconut Husk & Coir Supply|Natural Coconut Husk & Plantation Raw Materials.|Dependable bulk supply of matured coconut husks, extracted coir fibre, coco pith, and graded husk chips from Dambadeniya, Kurunegala.|Raw Coconut Husks · Kurunegala, Sri Lanka',
    contentLabel: 'Slide Text (Tag | Headline | Subheadline | Bottom Caption)',
    contentHint: 'Separate 4 parts using the "|" symbol: Top Tag | Main Headline | Description | Bottom Image Caption',
  },
  {
    slotId: 'home_hero_slide_2',
    page: 'Home',
    section: 'Hero Carousel · Slide 2',
    title: 'Sun-Dried Coir Fibre Hero Banner',
    description: 'Second full-screen hero slide on the Home page highlighting golden coir fibre.',
    recommendedRatio: '16:9 Landscape (1920×1080)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      'Extracted & Sun-Dried Coir Fibre|Clean, Resilient Coir Fibre Prepared for Industry.|Carefully separated brown and bristle coir fibres sun-cured in open preparation yards for twine, mattress, erosion control, and industrial buyers.|Sun-Cured Golden Coir Fibre · Dambadeniya Yard',
    contentLabel: 'Slide Text (Tag | Headline | Subheadline | Bottom Caption)',
    contentHint: 'Separate 4 parts using the "|" symbol: Top Tag | Main Headline | Description | Bottom Image Caption',
  },
  {
    slotId: 'home_hero_slide_3',
    page: 'Home',
    section: 'Hero Carousel · Slide 3',
    title: 'Plantation Sourcing Hero Banner',
    description: 'Third full-screen hero slide on the Home page featuring Sri Lankan coconut estates.',
    recommendedRatio: '16:9 Landscape (1920×1080)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      "Sri Lanka's Coconut Triangle|Direct Plantation Sourcing with Trade Reliability.|Positioned within the coconut estates of North Western Sri Lanka for steady raw material access, honest grading, and straightforward B2B dispatch.|Coconut Triangle Plantation Belt · Kurunegala District",
    contentLabel: 'Slide Text (Tag | Headline | Subheadline | Bottom Caption)',
    contentHint: 'Separate 4 parts using the "|" symbol: Top Tag | Main Headline | Description | Bottom Image Caption',
  },
  {
    slotId: 'home_why_choose_main',
    page: 'Home',
    section: 'Why Choose Us · Main Feature Photo',
    title: 'Kurunegala Estate & Yard Feature',
    description: 'Primary vertical/4:3 feature photograph in the "Why Choose Sanduwara Lanka" section.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      "Why Choose Sanduwara Lanka|A Practical Supply Partner Built on Regional Access & Clear Communication.|Buyers working with raw agricultural commodities need reliable information on stock, moisture condition, grading, and dispatch timing. We focus on straightforward execution from our yard in Dambadeniya.|Dambadeniya, Kurunegala · Sri Lanka's Coconut Triangle",
    contentLabel: 'Section Text (Eyebrow | Headline | Paragraph | Image Caption)',
    contentHint: 'Separate 4 parts using "|": Eyebrow | Main Headline | Description Paragraph | Overlay Caption',
  },
  {
    slotId: 'home_why_choose_secondary_1',
    page: 'Home',
    section: 'Why Choose Us · Secondary Left Card',
    title: 'Sun-Cured Fibre Preparation Thumbnail',
    description: 'Bottom-left secondary photo card in the "Why Choose Sanduwara Lanka" section.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText: 'Sun-Cured Fibre Preparation',
    contentLabel: 'Photo Caption',
  },
  {
    slotId: 'home_why_choose_secondary_2',
    page: 'Home',
    section: 'Why Choose Us · Secondary Right Card',
    title: 'Bundled Coir & Husk Dispatch Thumbnail',
    description: 'Bottom-right secondary photo card in the "Why Choose Sanduwara Lanka" section.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText: 'Bundled Coir & Husk Dispatch',
    contentLabel: 'Photo Caption',
  },
  {
    slotId: 'home_process_step_1',
    page: 'Home',
    section: 'Process Gallery · Step 01',
    title: 'Step 01 · Plantation & Estate Sourcing',
    description: 'First card in the 4-step sourcing & handling gallery on the Home page.',
    recommendedRatio: '16:10 Landscape (900×560)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      'Plantation & Estate Sourcing|Direct access to coconut estates across Dambadeniya and Kurunegala.',
    contentLabel: 'Step Text (Title | Short Summary)',
    contentHint: 'Separate Title and Short Summary with "|"',
  },
  {
    slotId: 'home_process_step_2',
    page: 'Home',
    section: 'Process Gallery · Step 02',
    title: 'Step 02 · Husk Selection & Natural Seasoning',
    description: 'Second card in the 4-step sourcing & handling gallery on the Home page.',
    recommendedRatio: '16:10 Landscape (900×560)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Husk Selection & Natural Seasoning|Sorting matured husks by shell integrity, fibre length, and moisture.',
    contentLabel: 'Step Text (Title | Short Summary)',
    contentHint: 'Separate Title and Short Summary with "|"',
  },
  {
    slotId: 'home_process_step_3',
    page: 'Home',
    section: 'Process Gallery · Step 03',
    title: 'Step 03 · Fibre Extraction, Sifting & Sun-Curing',
    description: 'Third card in the 4-step sourcing & handling gallery on the Home page.',
    recommendedRatio: '16:10 Landscape (900×560)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Fibre Extraction, Sifting & Sun-Curing|Separating coir fibre, coco pith, and cut husk chips in open yards.',
    contentLabel: 'Step Text (Title | Short Summary)',
    contentHint: 'Separate Title and Short Summary with "|"',
  },
  {
    slotId: 'home_process_step_4',
    page: 'Home',
    section: 'Process Gallery · Step 04',
    title: 'Step 04 · Baling, Packing & Dispatch Coordination',
    description: 'Fourth card in the 4-step sourcing & handling gallery on the Home page.',
    recommendedRatio: '16:10 Landscape (900×560)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Baling, Packing & Dispatch Coordination|Preparing bundled bales, bulk bags, or loose loads for buyer pickup.',
    contentLabel: 'Step Text (Title | Short Summary)',
    contentHint: 'Separate Title and Short Summary with "|"',
  },
  {
    slotId: 'home_testimonial_1',
    page: 'Home',
    section: 'Buyer Perspectives · Quote 01',
    title: 'Nursery & Grow-Media Buyer Feedback',
    description: 'First buyer perspective quote in the dark green testimonial showcase on the Home page.',
    recommendedRatio: '1:1 Square or 4:3 Portrait (Optional Photo)',
    defaultImage: '',
    allowEmptyImage: true,
    defaultContentText:
      'Consistent husk grading and honest communication on drying times before dispatch. Having a direct contact in the Kurunegala coconut belt makes scheduling regular loads straightforward.|Commercial Nursery & Grow-Media Buyer|Horticultural Substrate Procurement · Sri Lanka|Horticultural & Substrate Supply',
    contentLabel: 'Quote Text (Quote | Role | Location/Sector | Category Badge)',
    contentHint: 'Separate 4 parts using "|": Quote | Buyer Role | Sector & Country | Category Badge',
  },
  {
    slotId: 'home_testimonial_2',
    page: 'Home',
    section: 'Buyer Perspectives · Quote 02',
    title: 'Coir Processing & Twine Partner Feedback',
    description: 'Second buyer perspective quote in the dark green testimonial showcase on the Home page.',
    recommendedRatio: '1:1 Square or 4:3 Portrait (Optional Photo)',
    defaultImage: '',
    allowEmptyImage: true,
    defaultContentText:
      'The golden coir fibre bundles arrive clean, well-sorted, and at the moisture condition we agreed on. Sanduwara Lanka understands what processing mills look for in raw fibre stock.|Coir Processing & Twine Manufacturing Partner|Industrial Fibre Sourcing · Western Province|Industrial Coir Fibre',
    contentLabel: 'Quote Text (Quote | Role | Location/Sector | Category Badge)',
    contentHint: 'Separate 4 parts using "|": Quote | Buyer Role | Sector & Country | Category Badge',
  },
  {
    slotId: 'home_testimonial_3',
    page: 'Home',
    section: 'Buyer Perspectives · Quote 03',
    title: 'Agricultural Export Coordinator Feedback',
    description: 'Third buyer perspective quote in the dark green testimonial showcase on the Home page.',
    recommendedRatio: '1:1 Square or 4:3 Portrait (Optional Photo)',
    defaultImage: '',
    allowEmptyImage: true,
    defaultContentText:
      'When sourcing bulk husk chips and coco pith for export consolidation, clarity on lead times and packing formats matters most. Their team responds quickly on WhatsApp and delivers as discussed.|Agricultural Commodity Export Coordinator|Export Consolidation & Trade · Colombo|Export & Bulk Consolidation',
    contentLabel: 'Quote Text (Quote | Role | Location/Sector | Category Badge)',
    contentHint: 'Separate 4 parts using "|": Quote | Buyer Role | Sector & Country | Category Badge',
  },
  {
    slotId: 'products_hero_banner',
    page: 'Products',
    section: 'Products Page · Header Banner',
    title: 'Products & Materials Hero Backdrop',
    description: 'Full-width header background image on the Products & Materials page.',
    recommendedRatio: '21:9 Wide Banner (1920×820)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      'Product & Material Catalog|Coconut Husk, Coir & Plantation Raw Materials.|Explore our core supply categories below. Every material is sourced from the Kurunegala coconut belt and prepared to practical trade standards for commercial, agricultural, and industrial buyers.',
    contentLabel: 'Banner Text (Eyebrow | Headline | Description)',
    contentHint: 'Separate 3 parts using "|": Eyebrow | Main Headline | Subtitle Description',
  },
  {
    slotId: 'about_hero_feature',
    page: 'About',
    section: 'About Us · Hero Feature Photo',
    title: 'About Page Plantation Showcase',
    description: 'Featured framed photograph on the right side of the About Us hero section.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      'About Sanduwara Lanka (PVT) LTD|Grounded in Sri Lanka’s Coconut Triangle, Focused on Dependable Supply.|Sanduwara Lanka (PVT) LTD is a coconut husk, coir, and agricultural raw-material supplier based in Dambadeniya, Kurunegala. We bridge the gap between regional plantation harvests and commercial buyers seeking consistent, well-prepared coconut by-products.|Kospelawaththa,ihala kospela,Dambadeniya · Kurunegala District',
    contentLabel: 'Hero Text (Eyebrow | Headline | Lead Paragraph | Image Caption)',
    contentHint: 'Separate 4 parts using "|": Eyebrow | Headline | Lead Paragraph | Photo Caption',
  },
  {
    slotId: 'about_resource_1',
    page: 'About',
    section: 'Resource Utilization · Card 01',
    title: '01 · Matured Coconut Husk',
    description: 'First card in the "Value in Every Layer of the Coconut Husk" section on the About Us page.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Matured Coconut Husk|Harvested from established palms in the Kurunegala region, providing a renewable agricultural base.',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'about_resource_2',
    page: 'About',
    section: 'Resource Utilization · Card 02',
    title: '02 · Natural Coir Fibre',
    description: 'Second card in the "Value in Every Layer of the Coconut Husk" section on the About Us page.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.coirFibre,
    defaultContentText:
      'Natural Coir Fibre|Extracted from the fibrous mesocarp for twine, mats, brushes, upholstery, and soil engineering.',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'about_resource_3',
    page: 'About',
    section: 'Resource Utilization · Card 03',
    title: '03 · Coco Pith & Husk Chips',
    description: 'Third card in the "Value in Every Layer of the Coconut Husk" section on the About Us page.',
    recommendedRatio: '16:10 Landscape (800×500)',
    defaultImage: SITE_IMAGES.huskChips,
    defaultContentText:
      'Coco Pith & Husk Chips|Recovered during fibre separation and cutting, turning the remaining husk structure into high-value growing media.',
    contentLabel: 'Card Text (Title | Description)',
    contentHint: 'Separate Title and Description using "|"',
  },
  {
    slotId: 'process_stage_1',
    page: 'Process',
    section: 'Sourcing & Process · Stage 01',
    title: 'Stage 01 · Plantation & Estate Sourcing',
    description: 'Large showcase image for Stage 01 on the Sourcing & Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.plantationBanner,
    defaultContentText:
      'Plantation & Estate Sourcing|Direct access to coconut estates across Dambadeniya and the Kurunegala district.|Operating inside Sri Lanka’s Coconut Triangle allows us to source matured coconut husks directly from regional estates, collection networks, and local harvest yards. Proximity to the source reduces unnecessary transport handling and keeps raw material supply consistent across harvesting cycles.|Sourcing from mature coconut palms in the North Western Province*Estate-level collection and regional transport to our Dambadeniya yard*Continuous intake aligned with local coconut harvesting cycles',
    contentLabel: 'Stage 01 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
  {
    slotId: 'process_stage_2',
    page: 'Process',
    section: 'Sourcing & Process · Stage 02',
    title: 'Stage 02 · Husk Selection & Natural Seasoning',
    description: 'Large showcase image for Stage 02 on the Sourcing & Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.heroHusks,
    defaultContentText:
      'Husk Selection & Natural Seasoning|Sorting husks by maturity, fibre quality, and moisture condition.|Raw husks are inspected upon arrival and organized into yard stacks according to maturity, shell condition, and intended downstream use. Husks destined for fibre extraction, chip cutting, or whole-husk supply are seasoned and managed to prevent contamination from soil or foreign debris.|Sorting by husk maturity and natural brown fibre resilience*Controlled open-yard stacking for airflow and seasoning*Separation of raw stock for fibre mills versus horticultural chip cutting',
    contentLabel: 'Stage 02 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
  {
    slotId: 'process_stage_3',
    page: 'Process',
    section: 'Sourcing & Process · Stage 03',
    title: 'Stage 03 · Fibre Extraction, Sifting & Sun-Curing',
    description: 'Large showcase image for Stage 03 on the Sourcing & Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.preparationYard,
    defaultContentText:
      'Fibre Extraction, Sifting & Sun-Curing|Clean separation of coir fibre, coco pith, and uniform husk chips.|Through mechanical extraction, cutting, and sun-drying, raw husks are converted into distinct product streams: golden-brown coir fibre, fine coco pith, and angular husk chips. Materials are spread across clean drying yards to achieve practical moisture levels before bundling or bagging.|Natural sun-drying to stabilize moisture before packing*Screening and sifting to reduce excessive dust or oversized fragments*Dedicated preparation for fibre, pith, and chip orders',
    contentLabel: 'Stage 03 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
  {
    slotId: 'process_stage_4',
    page: 'Process',
    section: 'Sourcing & Process · Stage 04',
    title: 'Stage 04 · Baling, Packing & Dispatch Coordination',
    description: 'Large showcase image for Stage 04 on the Sourcing & Process page.',
    recommendedRatio: '4:3 Landscape (1200×900)',
    defaultImage: SITE_IMAGES.supplyBales,
    defaultContentText:
      'Baling, Packing & Dispatch Coordination|Prepared in bales, bulk bags, or loose loads ready for buyer transport.|Once materials meet the agreed grade and dryness, they are compressed into strapped bales, packed into woven poly bags, or staged for direct lorry and container loading. We coordinate closely with buyers on load readiness, collection schedules, and documentation.|Strapped fibre bales, bagged pith/chips, or bulk lorry loading*Pre-dispatch visual inspection for batch uniformity*Direct communication with buyer transport and logistics teams',
    contentLabel: 'Stage 04 Text (Title | Subtitle | Description | Bullet1*Bullet2*Bullet3)',
    contentHint: 'Separate 4 parts with "|". Separate bullet points in the 4th part with "*"',
  },
];

export const MATERIALS: MaterialItem[] = [
  {
    id: 'raw-coconut-husks',
    slug: 'raw-coconut-husks',
    name: 'Raw Coconut Husks',
    category: 'Primary Plantation Raw Material',
    filterCategory: 'Coconut Husk & Fibre',
    shortTagline: 'Matured, field-sorted coconut husks from Kurunegala estates for fibre mills, chip processors, and bulk buyers.',
    description:
      'Sourced directly from coconut estates across Dambadeniya and the surrounding Kurunegala district, our raw coconut husks are selected for maturity, fibre density, and clean handling. Suitable for coir extraction mills, husk chip producers, and agricultural processors requiring steady raw intake.',
    keyCharacteristics: [
      'Matured brown coconut husks with strong natural fibre structure',
      'Sorted to minimize immature green husks, stones, and field debris',
      'Available as whole husk segments or pre-sorted yard lots',
      'Consistent year-round sourcing from the North Western Coconut Triangle',
    ],
    commonApplications: [
      'Raw feedstock for coir fibre extraction and defibering mills',
      'Production of coconut husk chips and horticultural mulch',
      'Biomass, drainage bedding, and traditional agricultural uses',
    ],
    supplyFormat: 'Loose bulk lorry loads, bundled husk lots, or buyer-specified yard collection',
    MOQ: 'Bulk lorry load or custom trade volume upon inquiry',
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Stacks of matured brown raw coconut husks in Kurunegala, Sri Lanka',
    photoVariant: 'husks',
    highlightBadge: 'Direct Plantation Intake',
  },
  {
    id: 'coir-fibre-bales',
    slug: 'coir-fibre-bales',
    name: 'Coir Fibre (Brown & Bristle Fibre)',
    category: 'Extracted Natural Fibre',
    filterCategory: 'Coconut Husk & Fibre',
    shortTagline: 'Clean, sun-dried golden-brown coir fibre graded for mattress, twine, brush, and erosion-control manufacturing.',
    description:
      'Extracted from seasoned coconut husks and naturally sun-cured, our coir fibre offers high tensile resilience, natural resistance to dampness, and dependable fibre length. We supply graded brown fibre according to buyer moisture, cleanliness, and baling preferences.',
    keyCharacteristics: [
      'Natural golden-brown hue with resilient, springy cellular structure',
      'Sun-dried and screened to reduce excess pith dust and short impurities',
      'High durability in wet, humid, and soil-contact environments',
      'Graded to suit spinning, twisted fibre, mattress, or geotextile applications',
    ],
    commonApplications: [
      'Mattress padding, rubberized coir sheets, and upholstery',
      'Coir twine, rope, doormats, and industrial brushes',
      'Erosion control blankets, coir logs, and soil stabilization mats',
    ],
    supplyFormat: 'Compressed strapped bales or bundled coils prepared for local or export dispatch',
    MOQ: 'Commercial bale batch / full load per buyer specification',
    image: SITE_IMAGES.coirFibre,
    imageAlt: 'Sun-dried golden brown coir fibre bundles ready for baling',
    photoVariant: 'fibre',
    highlightBadge: 'Sun-Dried & Graded',
  },
  {
    id: 'coco-pith-peat',
    slug: 'coco-pith-peat',
    name: 'Coco Pith / Coco Peat',
    category: 'Horticultural Growing Medium',
    filterCategory: 'Peat & Pith',
    shortTagline: 'High-porosity natural coconut pith for commercial nurseries, hydroponics, and soil conditioning.',
    description:
      'Separated during husk defibering and carefully screened, coco pith (coco peat) acts as an exceptional organic sponge with balanced air-filled porosity and water retention. Available in raw unwashed, aged, or low-EC washed grades depending on your crop or substrate blending requirements.',
    keyCharacteristics: [
      'Excellent moisture retention paired with root-zone aeration',
      'Screened to remove coarse long fibres and foreign matter',
      '100% renewable, biodegradable plantation by-product',
      'Can be supplied loose in bulk bags or prepared for block/grow-bag pressing',
    ],
    commonApplications: [
      'Greenhouse vegetables, berry cultivation, and hydroponic media blends',
      'Seed germination trays, potting mix manufacturing, and nursery propagation',
      'Soil amendment for sandy or compacted agricultural land',
    ],
    supplyFormat: 'Bulk woven polypropylene bags, loose bulk loads, or custom compressed formats',
    MOQ: 'Custom trade lot based on bag count or tonnage',
    image: SITE_IMAGES.preparationYard,
    imageAlt: 'Coco pith and natural coconut substrate drying in preparation yard',
    photoVariant: 'pith',
    highlightBadge: 'Substrate & Nursery Grade',
  },
  {
    id: 'coconut-husk-chips',
    slug: 'coconut-husk-chips',
    name: 'Coconut Husk Chips',
    category: 'Cut Husk Media & Mulch',
    filterCategory: 'Chips & Mulch',
    shortTagline: 'Uniformly cut coconut husk cubes providing superior drainage and root aeration for orchids, anthuriums, and custom substrates.',
    description:
      'Cut from matured coconut husks into uniform chunk sizes, coconut husk chips combine the water-holding cells of coco pith with the structural air pockets of short coir fibres. They resist rapid compaction and breakdown, making them ideal for long-cycle container crops and tropical floriculture.',
    keyCharacteristics: [
      'Clean, angular husk cuts with low loose-dust content',
      'Creates lasting air pockets in root zones to prevent waterlogging',
      'Long-lasting organic structure that breaks down slowly over seasons',
      'Available in standard horticultural cut sizes upon request',
    ],
    commonApplications: [
      'Orchid, anthurium, bromeliad, and tropical plant cultivation',
      'Coarse aeration component in custom coco peat and potting mixes',
      'Decorative and moisture-conserving surface mulching',
    ],
    supplyFormat: 'Bulk poly bags or consolidated pallet/bale quantities',
    MOQ: 'Made-to-order batch or mixed load with coco pith',
    image: SITE_IMAGES.huskChips,
    imageAlt: 'Cut coconut husk chips for orchid and horticultural substrate',
    photoVariant: 'chips',
    highlightBadge: 'Uniform Cut Sizes',
  },
  {
    id: 'baled-coir-bulk-supply',
    slug: 'baled-coir-bulk-supply',
    name: 'Baled Coir & Custom Plantation Orders',
    category: 'B2B Bulk & Export Supply',
    filterCategory: 'Custom Supply',
    shortTagline: 'Tailored wholesale batches, contract sourcing, and scheduled dispatches for processors, exporters, and industrial buyers.',
    description:
      'Beyond standard catalog items, Sanduwara Lanka works directly with local exporters, manufacturing plants, and international trade buyers to prepare custom-graded coconut raw material shipments. We align husk selection, drying targets, and packing formats with your operational schedule.',
    keyCharacteristics: [
      'Flexible grading for moisture content, fibre length, or chip cut size',
      'Direct coordination from our Dambadeniya, Kurunegala facility',
      'Support for recurring monthly supply schedules and seasonal volume planning',
      'Transparent pre-dispatch inspection and direct communication',
    ],
    commonApplications: [
      'Feedstock supply for Sri Lankan coir value-addition exporters',
      'Mixed container or lorry consolidation of fibre, pith, and chips',
      'Long-term raw material procurement partnerships',
    ],
    supplyFormat: 'Strapped bales, jumbo bags, standard bags, or direct transport loading',
    MOQ: 'Discussed per project and delivery schedule',
    image: SITE_IMAGES.supplyBales,
    imageAlt: 'Baled coir fibre and stacked raw material bundles ready for dispatch',
    photoVariant: 'bales',
    highlightBadge: 'Custom Trade Orders',
  },
];

export const WHY_CHOOSE_US: WhyChooseUsItem[] = [
  {
    title: 'Rooted in Kurunegala’s Coconut Belt',
    description:
      'Located in Dambadeniya within Sri Lanka’s premier coconut-growing region, giving us direct access to fresh, mature plantation harvests year-round.',
    icon: 'plantation',
  },
  {
    title: 'Consistent Grading & Sorting',
    description:
      'We inspect and sort raw husks, extracted fibre, pith, and chips carefully so buyers receive predictable material quality without unexpected debris.',
    icon: 'grading',
  },
  {
    title: 'Natural Sun-Drying & Yard Care',
    description:
      'Materials are seasoned and sun-cured with proper yard management to help maintain practical moisture levels prior to baling or bagging.',
    icon: 'coconut',
  },
  {
    title: 'Flexible B2B Supply Formats',
    description:
      'Whether you require loose lorry loads of raw husks, compressed coir bales, or bagged husk chips, we adapt packing to your transport workflow.',
    icon: 'fibre',
  },
  {
    title: 'Dependable Dispatch & Scheduling',
    description:
      'Clear lead times, honest stock updates, and smooth loading coordination from our Kurunegala yard for domestic processors and export consolidators.',
    icon: 'dispatch',
  },
  {
    title: 'Responsive Direct Communication',
    description:
      'Speak directly with our operations team via phone, WhatsApp, or email for fast quotations, sample photos, and order follow-ups.',
    icon: 'partnership',
  },
];

export const PROCESS_STEPS: ProcessStage[] = [
  {
    stepNumber: '01',
    title: 'Plantation & Estate Sourcing',
    subtitle: 'Direct access to coconut estates across Dambadeniya and the Kurunegala district.',
    description:
      'Operating inside Sri Lanka’s Coconut Triangle allows us to source matured coconut husks directly from regional estates, collection networks, and local harvest yards. Proximity to the source reduces unnecessary transport handling and keeps raw material supply consistent across harvesting cycles.',
    highlights: [
      'Sourcing from mature coconut palms in the North Western Province',
      'Estate-level collection and regional transport to our Dambadeniya yard',
      'Continuous intake aligned with local coconut harvesting cycles',
    ],
    image: SITE_IMAGES.plantationBanner,
    imageAlt: 'Sri Lankan coconut plantation landscape in Kurunegala',
  },
  {
    stepNumber: '02',
    title: 'Husk Selection & Natural Seasoning',
    subtitle: 'Sorting husks by maturity, fibre quality, and moisture condition.',
    description:
      'Raw husks are inspected upon arrival and organized into yard stacks according to maturity, shell condition, and intended downstream use. Husks destined for fibre extraction, chip cutting, or whole-husk supply are seasoned and managed to prevent contamination from soil or foreign debris.',
    highlights: [
      'Sorting by husk maturity and natural brown fibre resilience',
      'Controlled open-yard stacking for airflow and seasoning',
      'Separation of raw stock for fibre mills versus horticultural chip cutting',
    ],
    image: SITE_IMAGES.heroHusks,
    imageAlt: 'Stacked raw coconut husks undergoing selection and seasoning',
  },
  {
    stepNumber: '03',
    title: 'Fibre Extraction, Sifting & Sun-Curing',
    subtitle: 'Clean separation of coir fibre, coco pith, and uniform husk chips.',
    description:
      'Through mechanical extraction, cutting, and sun-drying, raw husks are converted into distinct product streams: golden-brown coir fibre, fine coco pith, and angular husk chips. Materials are spread across clean drying yards to achieve practical moisture levels before bundling or bagging.',
    highlights: [
      'Natural sun-drying to stabilize moisture before packing',
      'Screening and sifting to reduce excessive dust or oversized fragments',
      'Dedicated preparation for fibre, pith, and chip orders',
    ],
    image: SITE_IMAGES.preparationYard,
    imageAlt: 'Coconut fibre and coco pith drying in open preparation yard',
  },
  {
    stepNumber: '04',
    title: 'Baling, Packing & Dispatch Coordination',
    subtitle: 'Prepared in bales, bulk bags, or loose loads ready for buyer transport.',
    description:
      'Once materials meet the agreed grade and dryness, they are compressed into strapped bales, packed into woven poly bags, or staged for direct lorry and container loading. We coordinate closely with buyers on load readiness, collection schedules, and documentation.',
    highlights: [
      'Strapped fibre bales, bagged pith/chips, or bulk lorry loading',
      'Pre-dispatch visual inspection for batch uniformity',
      'Direct communication with buyer transport and logistics teams',
    ],
    image: SITE_IMAGES.supplyBales,
    imageAlt: 'Compressed coir fibre bales stacked for dispatch',
  },
];

export const SUSTAINABILITY_SEQUENCE = [
  {
    step: '01',
    title: 'Matured Coconut Husk',
    detail: 'Harvested from established palms in the Kurunegala region, providing a renewable agricultural base.',
    image: SITE_IMAGES.heroHusks,
  },
  {
    step: '02',
    title: 'Natural Coir Fibre',
    detail: 'Extracted from the fibrous mesocarp for twine, mats, brushes, upholstery, and soil engineering.',
    image: SITE_IMAGES.coirFibre,
  },
  {
    step: '03',
    title: 'Coco Pith & Husk Chips',
    detail: 'Recovered during fibre separation and cutting, turning the remaining husk structure into high-value growing media.',
    image: SITE_IMAGES.huskChips,
  },
] as const;
