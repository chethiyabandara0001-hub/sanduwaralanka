import { describe, it, expect } from 'vitest';
import {
  type AdminInquiryRecord,
  type MaterialAvailabilityRecord,
  type SupplyUpdateRecord,
  buildInquiriesCsv,
  computeAdminMetrics,
  filterAdminInquiries,
  parseMultilineList,
  slugifyMaterialName,
  validateMaterialAvailabilityDraft,
  validateSiteSectionImageDraft,
  validateSupplyUpdateDraft,
} from './admin';

const sampleInquiries: AdminInquiryRecord[] = [
  {
    id: 'inq-1',
    referenceCode: 'SL-260329-1001',
    fullName: 'Nimal Perera',
    companyName: 'Ceylon Coir Exports',
    countryRegion: 'Sri Lanka',
    email: 'nimal@ceyloncoir.lk',
    phoneWhatsApp: '+94 77 111 2233',
    productsInterested: ['Raw Coconut Husks', 'Coir Fibre (Brown & Bristle Fibre)'],
    requiredQuantity: '25 tons monthly',
    deliveryDestination: 'Colombo Port',
    messageSpecifications: 'Low moisture sun-cured brown fibre bales required.',
    status: 'new',
    uid: 'user-1',
    sourcePage: '/contact',
    createdAtIso: '2026-03-29T08:30:00.000Z',
  },
  {
    id: 'inq-2',
    referenceCode: 'SL-260329-1002',
    fullName: 'Hiroshi Tanaka',
    companyName: 'GreenGrow Substrates',
    countryRegion: 'Japan',
    email: 'tanaka@greengrow.jp',
    phoneWhatsApp: '+81 90 1234 5678',
    productsInterested: ['Coconut Husk Chips'],
    requiredQuantity: '1x40ft HC container',
    deliveryDestination: 'Yokohama, Japan',
    messageSpecifications: 'Orchid grade uniform cut chips, low dust.',
    status: 'quoted',
    uid: null,
    sourcePage: '/contact',
    createdAtIso: '2026-03-29T10:15:00.000Z',
  },
];

describe('Admin Console Utilities', () => {
  it('computes dashboard metrics accurately across inquiries, materials, and updates', () => {
    const materials: MaterialAvailabilityRecord[] = [
      {
        id: 'raw-coconut-husks',
        slug: 'raw-coconut-husks',
        name: 'Raw Coconut Husks',
        category: 'Primary Raw Material',
        filterCategory: 'Coconut Husk & Fibre',
        shortTagline: 'Matured coconut husks from Kurunegala estates.',
        description:
          'Sourced directly from coconut estates across Dambadeniya and Kurunegala.',
        keyCharacteristics: ['Matured brown husks'],
        commonApplications: ['Coir fibre mills'],
        availabilityStatus: 'in-stock',
        supplyFormat: 'Loose lorry loads',
        moq: '1 lorry load',
        leadTimeNote: 'Ready in Dambadeniya yard',
        image: '/assets/images/bright_hero_husks_1796530132682.jpg',
        imageAlt: 'Raw coconut husks',
        highlightBadge: 'Direct Plantation Intake',
        published: true,
      },
      {
        id: 'coco-pith-peat',
        slug: 'coco-pith-peat',
        name: 'Coco Pith / Coco Peat',
        category: 'Growing Media',
        filterCategory: 'Peat & Pith',
        shortTagline: 'High-porosity natural coconut pith for commercial nurseries.',
        description:
          'Separated during husk defibering and carefully screened for nurseries.',
        keyCharacteristics: ['High moisture retention'],
        commonApplications: ['Greenhouse substrates'],
        availabilityStatus: 'made-to-order',
        supplyFormat: 'Bulk bags',
        moq: '5 tons',
        leadTimeNote: 'Prepared to order',
        image: '/assets/images/bright_preparation_yard_1796530176877.jpg',
        imageAlt: 'Coco pith drying',
        highlightBadge: 'Substrate Grade',
        published: true,
      },
    ];

    const updates: SupplyUpdateRecord[] = [
      {
        id: 'up-1',
        title: 'Fresh Kurunegala Harvest Intake',
        category: 'Raw Coconut Husks',
        summary: 'New matured husk stacks seasoned and ready for bulk dispatch.',
        availabilityNote: 'Immediate loading',
        published: true,
      },
    ];

    const metrics = computeAdminMetrics(sampleInquiries, materials, updates);
    expect(metrics.totalInquiries).toBe(2);
    expect(metrics.newInquiries).toBe(1);
    expect(metrics.quotedInquiries).toBe(1);
    expect(metrics.inStockMaterials).toBe(1);
    expect(metrics.activeUpdates).toBe(1);
  });

  it('filters inquiries by status, material, and search query', () => {
    const onlyNew = filterAdminInquiries(sampleInquiries, 'new', '');
    expect(onlyNew.length).toBe(1);
    expect(onlyNew[0].referenceCode).toBe('SL-260329-1001');

    const bySearch = filterAdminInquiries(sampleInquiries, 'all', 'Yokohama');
    expect(bySearch.length).toBe(1);
    expect(bySearch[0].fullName).toBe('Hiroshi Tanaka');

    const byMaterial = filterAdminInquiries(sampleInquiries, 'all', '', 'Husk Chips');
    expect(byMaterial.length).toBe(1);
    expect(byMaterial[0].companyName).toBe('GreenGrow Substrates');
  });

  it('validates material availability and supply update drafts', () => {
    const validMaterialErr = validateMaterialAvailabilityDraft({
      name: 'Raw Coconut Husks',
      category: 'Primary Raw Material',
      filterCategory: 'Coconut Husk & Fibre',
      shortTagline: 'Matured coconut husks from Kurunegala estates for fibre mills.',
      description:
        'Sourced directly from coconut estates across Dambadeniya and the surrounding Kurunegala district.',
      availabilityStatus: 'in-stock',
      supplyFormat: 'Loose bulk lorry loads',
      moq: '1 lorry load',
      leadTimeNote: 'Ready for dispatch',
      image: '/assets/images/bright_hero_husks_1796530132682.jpg',
      highlightBadge: 'Direct Plantation Intake',
      published: true,
    });
    expect(validMaterialErr).toBeNull();

    const invalidImageErr = validateMaterialAvailabilityDraft({
      name: 'Raw Coconut Husks',
      category: 'Primary Raw Material',
      availabilityStatus: 'in-stock',
      supplyFormat: 'Loose bulk lorry loads',
      moq: '1 lorry load',
      leadTimeNote: 'Ready',
      image: 'javascript:alert(1)',
      published: true,
    });
    expect(invalidImageErr).not.toBeNull();

    const invalidUpdateErr = validateSupplyUpdateDraft({
      title: 'Hi',
      category: 'Husks',
      summary: 'Too short',
      availabilityNote: '',
    });
    expect(invalidUpdateErr).not.toBeNull();
  });

  it('slugifies material names and parses multiline bullet lists cleanly', () => {
    expect(slugifyMaterialName('  Washed Low-EC Coco Peat Blocks! ')).toBe(
      'washed-low-ec-coco-peat-blocks'
    );

    const bullets = parseMultilineList(
      '• First characteristic\n- Second characteristic\n\n* Third item'
    );
    expect(bullets).toEqual([
      'First characteristic',
      'Second characteristic',
      'Third item',
    ]);
  });

  it('validates site section image slot updates', () => {
    const validSlotErr = validateSiteSectionImageDraft({
      slotId: 'home_hero_slide_1',
      page: 'Home',
      section: 'Hero Carousel · Slide 1',
      title: 'Raw Coconut Husks Hero Banner',
      imageUrl: '/assets/images/bright_hero_husks_1796530132682.jpg',
      imageAlt: 'Stacks of matured raw coconut husks in Kurunegala',
    });
    expect(validSlotErr).toBeNull();

    const invalidSlotErr = validateSiteSectionImageDraft({
      slotId: 'home_hero_slide_1',
      page: 'Home',
      section: 'Hero Carousel · Slide 1',
      title: 'Raw Coconut Husks Hero Banner',
      imageUrl: 'ftp://invalid-source',
      imageAlt: 'Valid alt text',
    });
    expect(invalidSlotErr).not.toBeNull();
  });

  it('exports RFC-4180 compliant CSV strings with proper escaping', () => {
    const csv = buildInquiriesCsv(sampleInquiries);
    expect(csv).toContain('Reference Code,Status,Submitted Date,Full Name');
    expect(csv).toContain('SL-260329-1001');
    expect(csv).toContain('"Yokohama, Japan"');
  });
});
