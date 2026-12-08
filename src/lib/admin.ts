import type {
  AdminDashboardMetrics,
  AdminInquiryRecord,
  AdminSection,
  InquiryStatus,
  MaterialAvailabilityRecord,
  MaterialFilterCategory,
  MaterialStockStatus,
  SiteSectionImageRecord,
  SiteVideoCategory,
  SiteVideoRecord,
  SupplyUpdateRecord,
} from '../types';

export type {
  AdminDashboardMetrics,
  AdminInquiryRecord,
  AdminSection,
  InquiryStatus,
  MaterialAvailabilityRecord,
  MaterialStockStatus,
  SiteSectionImageRecord,
  SiteVideoCategory,
  SiteVideoRecord,
  SupplyUpdateRecord,
};

export const INQUIRY_STATUS_OPTIONS: {
  value: InquiryStatus;
  label: string;
  badgeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'new',
    label: 'New Inquiry',
    badgeClass: 'bg-[#D49A45]/18 text-[#8C5828] border-[#D49A45]/40',
    dotClass: 'bg-[#D49A45]',
  },
  {
    value: 'reviewed',
    label: 'Under Review',
    badgeClass: 'bg-[#E5EFE8] text-[#10281E] border-[#10281E]/20',
    dotClass: 'bg-[#10281E]',
  },
  {
    value: 'quoted',
    label: 'Quotation Sent',
    badgeClass: 'bg-[#10281E] text-[#F9F6F0] border-[#10281E]',
    dotClass: 'bg-[#74C69D]',
  },
  {
    value: 'closed',
    label: 'Completed / Closed',
    badgeClass: 'bg-[#EFE8DC] text-[#5B6B60] border-[#D8CDBE]',
    dotClass: 'bg-[#7A8A7F]',
  },
];

export const MATERIAL_STOCK_OPTIONS: {
  value: MaterialStockStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    value: 'in-stock',
    label: 'Available for Dispatch',
    badgeClass: 'bg-[#E5EFE8] text-[#10281E] border-[#10281E]/20',
  },
  {
    value: 'made-to-order',
    label: 'Prepared to Order',
    badgeClass: 'bg-[#D49A45]/18 text-[#8C5828] border-[#D49A45]/40',
  },
  {
    value: 'seasonal',
    label: 'Seasonal Harvest Intake',
    badgeClass: 'bg-[#EFE8DC] text-[#6E563A] border-[#C9B69C]',
  },
  {
    value: 'limited',
    label: 'Limited Yard Allocation',
    badgeClass: 'bg-[#9E3B24]/12 text-[#9E3B24] border-[#9E3B24]/30',
  },
];

export function computeAdminMetrics(
  inquiries: AdminInquiryRecord[],
  materials: MaterialAvailabilityRecord[],
  updates: SupplyUpdateRecord[]
): AdminDashboardMetrics {
  let newInquiries = 0;
  let reviewedInquiries = 0;
  let quotedInquiries = 0;
  let closedInquiries = 0;

  for (const item of inquiries) {
    if (item.status === 'new') newInquiries++;
    else if (item.status === 'reviewed') reviewedInquiries++;
    else if (item.status === 'quoted') quotedInquiries++;
    else if (item.status === 'closed') closedInquiries++;
  }

  const activeUpdates = updates.filter((u) => u.published).length;
  const inStockMaterials = materials.filter(
    (m) => m.published && m.availabilityStatus === 'in-stock'
  ).length;

  return {
    totalInquiries: inquiries.length,
    newInquiries,
    reviewedInquiries,
    quotedInquiries,
    closedInquiries,
    activeUpdates,
    inStockMaterials,
  };
}

export function filterAdminInquiries(
  inquiries: AdminInquiryRecord[],
  statusFilter: 'all' | InquiryStatus,
  searchQuery: string,
  materialFilter = 'all'
): AdminInquiryRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedMaterial = materialFilter.trim().toLowerCase();

  return inquiries.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }

    if (
      normalizedMaterial !== 'all' &&
      !item.productsInterested.some((p) => p.toLowerCase().includes(normalizedMaterial))
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableFields = [
      item.referenceCode,
      item.fullName,
      item.companyName,
      item.countryRegion,
      item.email,
      item.phoneWhatsApp,
      item.deliveryDestination,
      item.requiredQuantity,
      item.messageSpecifications,
      ...item.productsInterested,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableFields.includes(normalizedQuery);
  });
}

export const MATERIAL_FILTER_CATEGORY_OPTIONS: Exclude<MaterialFilterCategory, 'All'>[] = [
  'Coconut Husks',
  'Peat & Pith',
  'Chips & Mulch',
  'Custom Supply',
];

export const SITE_ASSET_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'Raw Coconut Husks (Yard Stack)', url: '/assets/images/bright_hero_husks_1796530132682.jpg' },
  { label: 'Cut Coconut Husk Chips', url: '/assets/images/bright_husk_chips_1796530136257.jpg' },
  { label: 'Coconut Husk Preparation Yard', url: '/assets/images/bright_preparation_yard_1796530176877.jpg' },
  { label: 'Strapped Bales & Bulk Supply', url: '/assets/images/bright_supply_bales_1796530175815.jpg' },
  { label: 'Kurunegala Coconut Plantation', url: '/assets/images/bright_plantation_banner_1796530140043.jpg' },
];

export function slugifyMaterialName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function parseMultilineList(text: string, maxItems = 8, maxItemLength = 220): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter((line) => line.length >= 2)
    .map((line) => line.slice(0, maxItemLength))
    .slice(0, maxItems);
}

/**
 * Downscales and compresses a browser File using HTML5 Canvas into a compact binary WebP/JPEG Blob
 * suitable for direct upload to Cloudflare R2 object storage.
 */
export function prepareImageBlobForR2Upload(
  file: File,
  maxWidth = 1920,
  maxHeight = 1440,
  quality = 0.86
): Promise<{ blob: Blob; contentType: string; filename: string }> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      reject(new Error('Image file is too large (max 20 MB). Please choose a smaller photo.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (targetWidth > maxWidth || targetHeight > maxHeight) {
          const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight);
          targetWidth = Math.max(1, Math.round(targetWidth * ratio));
          targetHeight = Math.max(1, Math.round(targetHeight * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas context is unavailable for image processing.'));
          return;
        }

        ctx.fillStyle = '#F9F6F0';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const baseName = (file.name || 'photo')
          .replace(/\.[^.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 48) || 'photo';

        canvas.toBlob(
          (webpBlob) => {
            if (webpBlob && webpBlob.type === 'image/webp') {
              resolve({
                blob: webpBlob,
                contentType: 'image/webp',
                filename: `${baseName}.webp`,
              });
              return;
            }
            canvas.toBlob(
              (jpegBlob) => {
                if (!jpegBlob) {
                  reject(new Error('Failed to encode compressed image blob.'));
                  return;
                }
                resolve({
                  blob: jpegBlob,
                  contentType: 'image/jpeg',
                  filename: `${baseName}.jpg`,
                });
              },
              'image/jpeg',
              quality
            );
          },
          'image/webp',
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function isValidImageSource(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 950000) {
    return false;
  }
  return (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/api/r2/images/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

export function validateSiteSectionImageDraft(draft: {
  slotId: string;
  page: string;
  section: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  contentText?: string;
  allowEmptyImage?: boolean;
}): string | null {
  if (!draft.slotId || draft.slotId.trim().length < 2) {
    return 'Invalid section slot identifier.';
  }
  const hasImage = draft.imageUrl.trim().length > 0;
  if (!hasImage && !draft.allowEmptyImage) {
    return 'Please upload a photo from your device or choose a site image.';
  }
  if (hasImage && !isValidImageSource(draft.imageUrl)) {
    return 'Please upload a valid photo or enter a valid image URL.';
  }
  if (draft.imageAlt.trim().length < 3 || draft.imageAlt.trim().length > 240) {
    return 'Please enter an image caption / alt text (3–240 characters).';
  }
  if (typeof draft.contentText === 'string' && draft.contentText.trim().length > 3500) {
    return 'Section text content must be under 3,500 characters.';
  }
  return null;
}

export function validateMaterialAvailabilityDraft(
  draft: {
    name: string;
    category: string;
    filterCategory?: string;
    shortTagline?: string;
    description?: string;
    keyCharacteristics?: string[];
    commonApplications?: string[];
    availabilityStatus: MaterialStockStatus;
    supplyFormat: string;
    moq: string;
    leadTimeNote: string;
    image?: string;
    imageAlt?: string;
    highlightBadge?: string;
    published: boolean;
  }
): string | null {
  if (draft.name.trim().length < 2 || draft.name.trim().length > 140) {
    return 'Material name must be between 2 and 140 characters.';
  }
  if (draft.category.trim().length < 2 || draft.category.trim().length > 120) {
    return 'Category label must be between 2 and 120 characters.';
  }
  if (
    draft.filterCategory !== undefined &&
    !MATERIAL_FILTER_CATEGORY_OPTIONS.includes(
      draft.filterCategory as Exclude<MaterialFilterCategory, 'All'>
    )
  ) {
    return 'Please select a valid catalog tab category.';
  }
  if (
    draft.shortTagline !== undefined &&
    (draft.shortTagline.trim().length < 8 || draft.shortTagline.trim().length > 320)
  ) {
    return 'Short summary tagline must be between 8 and 320 characters.';
  }
  if (
    draft.description !== undefined &&
    (draft.description.trim().length < 15 || draft.description.trim().length > 2000)
  ) {
    return 'Full product description must be between 15 and 2,000 characters.';
  }
  if (!MATERIAL_STOCK_OPTIONS.some((opt) => opt.value === draft.availabilityStatus)) {
    return 'Please select a valid stock status.';
  }
  if (draft.supplyFormat.trim().length < 3 || draft.supplyFormat.trim().length > 300) {
    return 'Supply format must be between 3 and 300 characters.';
  }
  if (draft.moq.trim().length < 2 || draft.moq.trim().length > 200) {
    return 'MOQ description must be between 2 and 200 characters.';
  }
  if (draft.leadTimeNote.trim().length > 400) {
    return 'Lead time note must be under 400 characters.';
  }
  if (draft.image !== undefined && !isValidImageSource(draft.image)) {
    return 'Please select a valid image or upload a photo under 900 KB.';
  }
  if (
    draft.highlightBadge !== undefined &&
    (draft.highlightBadge.trim().length < 2 || draft.highlightBadge.trim().length > 90)
  ) {
    return 'Highlight badge text must be between 2 and 90 characters.';
  }
  return null;
}

export function validateSupplyUpdateDraft(
  draft: {
    title: string;
    category: string;
    summary: string;
    availabilityNote: string;
    image?: string;
    imageAlt?: string;
  }
): string | null {
  if (draft.title.trim().length < 4 || draft.title.trim().length > 160) {
    return 'Notice title must be between 4 and 160 characters.';
  }
  if (draft.category.trim().length < 2 || draft.category.trim().length > 100) {
    return 'Category must be between 2 and 100 characters.';
  }
  if (draft.summary.trim().length < 10 || draft.summary.trim().length > 1500) {
    return 'Dispatch summary must be between 10 and 1,500 characters.';
  }
  if (draft.availabilityNote.trim().length > 300) {
    return 'Availability note must be 300 characters or fewer.';
  }
  if (draft.image && draft.image.trim().length > 0 && !isValidImageSource(draft.image)) {
    return 'Optional notice photo must be a valid image or uploaded photo.';
  }
  return null;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/[",\n]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function buildInquiriesCsv(inquiries: AdminInquiryRecord[]): string {
  const headers = [
    'Reference Code',
    'Status',
    'Submitted Date',
    'Full Name',
    'Company',
    'Country / Region',
    'Email',
    'Phone / WhatsApp',
    'Materials Requested',
    'Required Quantity',
    'Delivery Destination',
    'Specifications / Notes',
  ];

  const rows = inquiries.map((item) => [
    item.referenceCode || item.id,
    item.status,
    item.createdAtIso || '',
    item.fullName,
    item.companyName,
    item.countryRegion,
    item.email,
    item.phoneWhatsApp,
    item.productsInterested.join('; '),
    item.requiredQuantity,
    item.deliveryDestination,
    item.messageSpecifications,
  ]);

  return [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(String(cell ?? ''))).join(',')),
  ].join('\n');
}

export const SITE_VIDEO_CATEGORY_OPTIONS: SiteVideoCategory[] = [
  'Operations & Yard',
  'Processing & Sorting',
  'Materials Showcase',
  'Dispatch & Loading',
];

export function validateSiteVideoDraft(draft: {
  title: string;
  description?: string;
  category: SiteVideoCategory;
  driveFileId: string;
}): string | null {
  const titleLen = (draft.title || '').trim().length;
  if (titleLen < 2 || titleLen > 140) {
    return 'Video title must be between 2 and 140 characters.';
  }
  if ((draft.description || '').trim().length > 600) {
    return 'Video description must be 600 characters or fewer.';
  }
  if (!SITE_VIDEO_CATEGORY_OPTIONS.includes(draft.category)) {
    return 'Please choose a valid video category.';
  }
  if (!/^[a-zA-Z0-9_-]{10,120}$/.test((draft.driveFileId || '').trim())) {
    return 'Please upload a video file or enter a valid Google Drive share link / file ID.';
  }
  return null;
}

export function formatVideoSizeLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return 'Google Drive Video';
  }
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
