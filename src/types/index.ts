export type MaterialFilterCategory =
  | 'All'
  | 'Coconut Husks'
  | 'Peat & Pith'
  | 'Chips & Mulch'
  | 'Custom Supply';

export interface SiteImageSlotDefinition {
  slotId: string;
  page: 'Home' | 'Products' | 'About' | 'Process' | 'Contact';
  section: string;
  title: string;
  description: string;
  recommendedRatio: string;
  defaultImage: string;
  allowEmptyImage?: boolean;
  defaultContentText?: string;
  contentLabel?: string;
  contentHint?: string;
}

export interface MaterialItem {
  id: string;
  slug: string;
  name: string;
  sinhalaNote?: string;
  category: string;
  filterCategory: Exclude<MaterialFilterCategory, 'All'>;
  shortTagline: string;
  description: string;
  keyCharacteristics: string[];
  commonApplications: string[];
  supplyFormat: string;
  MOQ: string;
  image: string;
  imageAlt: string;
  photoVariant: 'husks' | 'pith' | 'chips' | 'yard' | 'bales';
  highlightBadge: string;
}

export interface WhyChooseUsItem {
  title: string;
  description: string;
  icon: 'coconut' | 'grading' | 'plantation' | 'dispatch' | 'partnership';
}

export interface ProcessStage {
  step: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export type InquiryStatus = 'new' | 'reviewed' | 'quoted' | 'closed';

export type MaterialStockStatus = 'in-stock' | 'seasonal' | 'made-to-order' | 'limited';

export type AdminSection = 'inquiries' | 'availability' | 'images' | 'updates' | 'videos';

export type SiteVideoCategory =
  | 'Operations & Yard'
  | 'Processing & Sorting'
  | 'Materials Showcase'
  | 'Dispatch & Loading';

export interface SiteVideoRecord {
  id: string;
  title: string;
  description: string;
  category: SiteVideoCategory;
  driveFileId: string;
  embedUrl: string;
  driveViewUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  published: boolean;
  createdAt?: unknown;
  createdAtIso?: string;
  updatedAt?: unknown;
}

export interface AdminInquiryRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  companyName: string;
  countryRegion: string;
  email: string;
  phoneWhatsApp: string;
  productsInterested: string[];
  requiredQuantity: string;
  deliveryDestination: string;
  messageSpecifications: string;
  status: InquiryStatus;
  uid: string | null;
  sourcePage: string;
  createdAt?: unknown;
  createdAtIso?: string;
}

export interface MaterialAvailabilityRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  filterCategory: Exclude<MaterialFilterCategory, 'All'>;
  shortTagline: string;
  description: string;
  keyCharacteristics: string[];
  commonApplications: string[];
  availabilityStatus: MaterialStockStatus;
  supplyFormat: string;
  moq: string;
  leadTimeNote: string;
  image: string;
  imageAlt: string;
  highlightBadge: string;
  published: boolean;
  updatedAt?: unknown;
  updatedByEmail?: string;
}

export interface SupplyUpdateRecord {
  id: string;
  title: string;
  category: string;
  summary: string;
  availabilityNote: string;
  image?: string;
  imageAlt?: string;
  published: boolean;
  createdAt?: unknown;
  createdByEmail?: string;
}

export interface SiteSectionImageRecord {
  id: string;
  slotId: string;
  page: string;
  section: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  contentText?: string;
  updatedAt?: unknown;
  updatedByEmail?: string;
}

export interface AdminDashboardMetrics {
  totalInquiries: number;
  newInquiries: number;
  reviewedInquiries: number;
  quotedInquiries: number;
  closedInquiries: number;
  activeUpdates: number;
  inStockMaterials: number;
}

export interface InquiryFormPayload {
  fullName: string;
  companyName: string;
  countryRegion: string;
  email: string;
  phoneWhatsApp: string;
  productsInterested: string[];
  requiredQuantity: string;
  deliveryDestination: string;
  messageSpecifications: string;
}

export interface InquiryRecord extends InquiryFormPayload {
  id?: string;
  referenceCode: string;
  status: 'new' | 'reviewed' | 'quoted' | 'closed';
  uid: string | null;
  sourcePage: string;
  createdAt?: unknown;
}

export interface R2StorageStatus {
  configured: boolean;
  bucketName: string;
  publicDeliveryMode: 'custom-domain' | 'app-proxy';
  publicBaseUrlConfigured?: boolean;
  publicBaseUrl?: string;
  checked?: boolean;
  statusReason?: 'connected' | 'missing-env' | 'static-host' | 'network-error';
}
