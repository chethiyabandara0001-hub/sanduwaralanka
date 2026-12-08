import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';
import {
  auth,
  verifyAdminAccess,
  signInWithGooglePopup,
  connectGoogleDrivePopup,
  signOutFirebaseUser,
  fetchPublicStorefrontFallback,
  notifyFirestoreQuotaExceeded,
  submitQuotationInquiryRecord,
  subscribeInquiriesStream,
  fetchInquiriesList,
  updateInquiryStatusRecord,
  deleteInquiryRecord,
  subscribeAdminMaterialsStream,
  uploadFileToR2,
  type R2UploadStage,
  migrateLegacyImageToR2Storage,
  deleteR2ImageIfOwnedByApp,
  saveMaterialAvailabilityRecord,
  ensureInitialCatalogInFirestoreIfEmpty,
  deleteMaterialAvailabilityRecord,
  publishAllMaterialsToFirestoreRecords,
  subscribeAdminSupplyUpdatesStream,
  createSupplyUpdateRecord,
  updateSupplyUpdateRecord,
  deleteSupplyUpdateRecord,
  saveSiteSectionImageRecord,
  resetSiteSectionImageRecord,
  cleanupLegacyBase64ImagesInFirestore,
  type Base64CleanupReport,
  subscribeAdminSiteVideosStream,
  uploadAndCreateSiteVideoRecord,
  createLinkedSiteVideoRecord,
  updateSiteVideoRecord,
  deleteSiteVideoRecord,
} from '../services/firebase';
import {
  clearDriveAccessToken,
  hasDriveAccessToken,
  type DriveVideoUploadStage,
} from '../services/google-drive';
import {
  MATERIALS,
  SITE_IMAGES,
  SITE_IMAGE_SLOTS,
  type MaterialItem,
} from '../lib/catalog';
import type {
  AdminInquiryRecord,
  InquiryFormPayload,
  InquiryStatus,
  MaterialAvailabilityRecord,
  R2StorageStatus,
  SiteSectionImageRecord,
  SiteVideoCategory,
  SiteVideoRecord,
  SupplyUpdateRecord,
} from '../types';

export interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  driveConnected: boolean;
  publishedMaterials: MaterialAvailabilityRecord[];
  publishedUpdates: SupplyUpdateRecord[];
  publishedVideos: SiteVideoRecord[];
  siteImages: Record<string, SiteSectionImageRecord>;
  siteImagesReady: boolean;
  materialsReady: boolean;
  videosReady: boolean;
  publicSyncReady: boolean;
  r2Status: R2StorageStatus;
  base64PurgeSummary: Base64CleanupReport | null;
  purgeBase64FromFirestore: () => Promise<Base64CleanupReport>;
  liveCatalogMaterials: MaterialItem[];
  liveSiteImages: {
    heroHusks: string;
    huskChips: string;
    plantationBanner: string;
    supplyBales: string;
    preparationYard: string;
  };
  getSectionSlotImage: (slotId: string, fallbackUrl?: string) => string;
  getSectionSlotAlt: (slotId: string, fallbackAlt: string) => string;
  getSectionSlotText: (slotId: string, fallbackText?: string) => string;
  getSectionSlotParts: (slotId: string, fallbackParts: string[]) => string[];
  signInWithGoogle: (options?: { throwOnError?: boolean }) => Promise<User | null>;
  connectGoogleDrive: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  submitQuotationInquiry: (
    payload: InquiryFormPayload,
    sourcePage?: string
  ) => Promise<{ referenceCode: string; id: string }>;
  subscribeInquiries: (
    onUpdate: (items: AdminInquiryRecord[]) => void,
    onError?: (err: unknown) => void
  ) => Unsubscribe;
  fetchInquiries: () => Promise<AdminInquiryRecord[]>;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus) => Promise<void>;
  deleteInquiry: (inquiryId: string) => Promise<void>;
  subscribeAdminMaterials: (
    onUpdate: (items: MaterialAvailabilityRecord[]) => void
  ) => Unsubscribe;
  checkR2Status: () => Promise<void>;
  uploadImageToR2: (
    file: File,
    folder?: 'site-sections' | 'materials' | 'supply-updates',
    onStage?: (stage: R2UploadStage, detail?: string) => void
  ) => Promise<{ url: string; key: string; sizeBytes?: number }>;
  migrateLegacyImageToR2: (
    imageUrl: string,
    folder: 'site-sections' | 'materials' | 'supply-updates',
    filenameHint: string
  ) => Promise<string>;
  deleteR2ImageIfOwned: (imageUrl: string | undefined) => Promise<void>;
  saveMaterialAvailability: (record: MaterialAvailabilityRecord) => Promise<void>;
  ensureInitialCatalogInFirestore: () => Promise<void>;
  deleteMaterialAvailability: (slug: string) => Promise<void>;
  publishAllMaterialsToFirestore: (
    records: MaterialAvailabilityRecord[]
  ) => Promise<void>;
  subscribeAdminSupplyUpdates: (
    onUpdate: (items: SupplyUpdateRecord[]) => void
  ) => Unsubscribe;
  createSupplyUpdate: (draft: {
    title: string;
    category: string;
    summary: string;
    availabilityNote: string;
    image?: string;
    imageAlt?: string;
    published: boolean;
  }) => Promise<string>;
  updateSupplyUpdate: (
    updateId: string,
    patch: Partial<
      Pick<
        SupplyUpdateRecord,
        'title' | 'category' | 'summary' | 'availabilityNote' | 'published'
      >
    >
  ) => Promise<void>;
  deleteSupplyUpdate: (updateId: string) => Promise<void>;
  saveSiteSectionImage: (draft: {
    slotId: string;
    page: string;
    section: string;
    title: string;
    imageUrl: string;
    imageAlt: string;
    contentText?: string;
    allowEmptyImage?: boolean;
  }) => Promise<void>;
  resetSiteSectionImage: (slotId: string) => Promise<void>;
  subscribeAdminSiteVideos: (
    onUpdate: (items: SiteVideoRecord[]) => void
  ) => Unsubscribe;
  uploadAndCreateSiteVideo: (params: {
    file: File;
    title: string;
    description: string;
    category: SiteVideoCategory;
    published: boolean;
    onStage?: (stage: DriveVideoUploadStage, detail?: string) => void;
    onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
  }) => Promise<{ id: string; driveFileId: string; sharingWarning?: string }>;
  createLinkedSiteVideo: (draft: {
    title: string;
    description: string;
    category: SiteVideoCategory;
    driveUrlOrId: string;
    published: boolean;
  }) => Promise<string>;
  updateSiteVideo: (
    videoId: string,
    patch: Partial<Pick<SiteVideoRecord, 'title' | 'description' | 'category' | 'published'>>
  ) => Promise<void>;
  deleteSiteVideo: (
    videoId: string,
    options?: { driveFileId?: string; alsoDeleteFromDrive?: boolean }
  ) => Promise<void>;
}

const SITE_IMAGES_CACHE_KEY = 'sanduwara_site_images';
const MATERIALS_CACHE_KEY = 'sanduwara_materials';
const VIDEOS_CACHE_KEY = 'sanduwara_videos';

function readCachedSiteImages(): Record<string, SiteSectionImageRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(SITE_IMAGES_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SiteSectionImageRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveCachedSiteImages(map: Record<string, SiteSectionImageRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    const compact: Record<string, SiteSectionImageRecord> = {};
    for (const [k, v] of Object.entries(map)) {
      const url = (v.imageUrl || '').trim();
      if (url.startsWith('data:')) continue;
      compact[k] = v;
    }
    localStorage.setItem(SITE_IMAGES_CACHE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage errors
  }
}

function readCachedMaterials(): MaterialAvailabilityRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MATERIALS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MaterialAvailabilityRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCachedMaterials(items: MaterialAvailabilityRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    const compact = items.map((item) =>
      item.image?.startsWith('data:') ? { ...item, image: '' } : item
    );
    localStorage.setItem(MATERIALS_CACHE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage errors
  }
}

function readCachedVideos(): SiteVideoRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(VIDEOS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SiteVideoRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCachedVideos(items: SiteVideoRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(VIDEOS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

interface StorefrontSnapshotPayload {
  siteImages?: Record<string, SiteSectionImageRecord>;
  publishedMaterials?: MaterialAvailabilityRecord[];
  publishedUpdates?: SupplyUpdateRecord[];
  publishedVideos?: SiteVideoRecord[];
  quotaExceeded?: boolean;
}

const earlySnapshotPromise: Promise<StorefrontSnapshotPayload | null> =
  typeof window !== 'undefined'
    ? fetch('/api/storefront-snapshot')
        .then((res) => (res.ok ? (res.json() as Promise<StorefrontSnapshotPayload>) : null))
        .catch(() => null)
    : Promise.resolve(null);

export const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [driveConnected, setDriveConnected] = useState<boolean>(() =>
    hasDriveAccessToken()
  );

  const initialSiteImages = useMemo(() => readCachedSiteImages(), []);
  const initialMaterials = useMemo(() => readCachedMaterials(), []);
  const initialVideos = useMemo(() => readCachedVideos(), []);

  const [publishedMaterials, setPublishedMaterials] = useState<
    MaterialAvailabilityRecord[]
  >(initialMaterials);
  const [publishedUpdates, setPublishedUpdates] = useState<SupplyUpdateRecord[]>([]);
  const [publishedVideos, setPublishedVideos] = useState<SiteVideoRecord[]>(initialVideos);
  const [siteImages, setSiteImages] =
    useState<Record<string, SiteSectionImageRecord>>(initialSiteImages);
  const [siteImagesReady, setSiteImagesReady] = useState<boolean>(
    Object.keys(initialSiteImages).length > 0
  );
  const [materialsReady, setMaterialsReady] = useState<boolean>(
    initialMaterials.length > 0
  );
  const [videosReady, setVideosReady] = useState<boolean>(
    initialVideos.length > 0
  );

  const [r2Status, setR2Status] = useState<R2StorageStatus>({
    configured: false,
    bucketName: '',
    publicDeliveryMode: 'app-proxy',
    publicBaseUrlConfigured: false,
    publicBaseUrl: '',
    checked: false,
  });
  const [base64PurgeSummary, setBase64PurgeSummary] =
    useState<Base64CleanupReport | null>(null);

  const publicSyncReady = siteImagesReady && materialsReady;

  const checkR2Status = useCallback(async () => {
    const attemptFetch = async (): Promise<R2StorageStatus> => {
      const res = await fetch(`/api/r2/status?t=${Date.now()}`, {
        cache: 'no-store',
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok) {
        return {
          configured: false,
          bucketName: '',
          publicDeliveryMode: 'app-proxy',
          checked: true,
          statusReason: 'network-error',
        };
      }
      if (!contentType.includes('application/json')) {
        return {
          configured: false,
          bucketName: '',
          publicDeliveryMode: 'app-proxy',
          checked: true,
          statusReason: 'static-host',
        };
      }
      const data = (await res.json()) as R2StorageStatus;
      return {
        ...data,
        checked: true,
        statusReason: data.configured ? 'connected' : 'missing-env',
      };
    };

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await attemptFetch();
        setR2Status(result);
        if (result.configured || result.statusReason === 'static-host' || result.statusReason === 'missing-env') {
          return;
        }
      } catch {
        if (attempt === 2) {
          setR2Status((prev) => ({
            ...prev,
            checked: true,
            statusReason: prev.configured ? 'connected' : 'network-error',
          }));
          return;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const applySnapshotData = (data: StorefrontSnapshotPayload) => {
      if (!isMounted) return;

      if (data.siteImages && Object.keys(data.siteImages).length > 0) {
        setSiteImages(data.siteImages);
        saveCachedSiteImages(data.siteImages);
      }
      setSiteImagesReady(true);

      if (Array.isArray(data.publishedMaterials) && data.publishedMaterials.length > 0) {
        setPublishedMaterials(data.publishedMaterials);
        saveCachedMaterials(data.publishedMaterials);
      }
      setMaterialsReady(true);

      if (Array.isArray(data.publishedUpdates)) {
        setPublishedUpdates(data.publishedUpdates);
      }

      if (Array.isArray(data.publishedVideos)) {
        setPublishedVideos(data.publishedVideos);
        saveCachedVideos(data.publishedVideos);
      }
      setVideosReady(true);
    };

    const loadFromBoundedFirestore = async () => {
      try {
        const fallback = await fetchPublicStorefrontFallback();
        if (!isMounted) return;

        if (!fallback.quotaExceeded) {
          if (fallback.fetchedOk.siteImages) {
            setSiteImages(fallback.siteImages);
            saveCachedSiteImages(fallback.siteImages);
          }
          if (fallback.fetchedOk.materials) {
            setPublishedMaterials(fallback.materials);
            saveCachedMaterials(fallback.materials);
          }
          if (fallback.fetchedOk.updates) {
            setPublishedUpdates(fallback.updates);
          }
          if (fallback.fetchedOk.videos) {
            setPublishedVideos(fallback.videos);
            saveCachedVideos(fallback.videos);
          }
        }
      } catch {
        // Keep cached or catalog defaults if offline
      } finally {
        if (isMounted) {
          setSiteImagesReady(true);
          setMaterialsReady(true);
          setVideosReady(true);
        }
      }
    };

    // 1. Hydrate from fast server/edge REST snapshot first, falling back to bounded one-time getDocs
    const hydratePublicStorefront = async () => {
      try {
        const data = await earlySnapshotPromise;
        if (!isMounted) return;

        if (data?.quotaExceeded) {
          notifyFirestoreQuotaExceeded();
        }

        const hasSnapshotData = Boolean(
          data &&
            ((data.siteImages && Object.keys(data.siteImages).length > 0) ||
              (Array.isArray(data.publishedMaterials) && data.publishedMaterials.length > 0) ||
              (Array.isArray(data.publishedUpdates) && data.publishedUpdates.length > 0) ||
              (Array.isArray(data.publishedVideos) && data.publishedVideos.length > 0))
        );

        if (hasSnapshotData && data) {
          applySnapshotData(data);
          return;
        }

        if (data?.quotaExceeded) {
          setSiteImagesReady(true);
          setMaterialsReady(true);
          setVideosReady(true);
          return;
        }
      } catch {
        // Fall through to bounded Firestore read
      }

      await loadFromBoundedFirestore();
    };

    const handleCacheInvalidated = () => {
      void loadFromBoundedFirestore();
    };

    window.addEventListener('storefront-cache-invalidated', handleCacheInvalidated);
    void hydratePublicStorefront();
    void checkR2Status();

    const safetyTimer = window.setTimeout(() => {
      if (!isMounted) return;
      setSiteImagesReady(true);
      setMaterialsReady(true);
      setVideosReady(true);
    }, 3500);

    // 2. Auth state subscription (clears in-memory Drive token on sign-out)
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (!isMounted) return;
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        clearDriveAccessToken();
        setDriveConnected(false);
        setIsAdmin(false);
        return;
      }
      setDriveConnected(hasDriveAccessToken());
      const adminOk = await verifyAdminAccess(currentUser);
      if (!isMounted) return;
      setIsAdmin(adminOk);
      if (adminOk) {
        cleanupLegacyBase64ImagesInFirestore(false)
          .then((report) => {
            if (!isMounted) return;
            if (
              report.deletedCount > 0 ||
              report.cleanedCount > 0 ||
              report.remainingCount > 0 ||
              report.error
            ) {
              setBase64PurgeSummary(report);
            }
          })
          .catch(() => {});
      }
    });

    return () => {
      isMounted = false;
      window.clearTimeout(safetyTimer);
      window.removeEventListener('storefront-cache-invalidated', handleCacheInvalidated);
      unsubAuth();
    };
  }, [checkR2Status]);

  const getSectionSlotImage = useCallback(
    (slotId: string, fallbackUrl?: string): string => {
      const override = siteImages[slotId];
      const slotMeta = SITE_IMAGE_SLOTS.find((s) => s.slotId === slotId);
      if (override) {
        if (override.imageUrl && override.imageUrl.trim().length > 0) {
          return override.imageUrl;
        }
        if (slotMeta?.allowEmptyImage) {
          return '';
        }
      }
      if (!siteImagesReady) {
        return '';
      }
      if (fallbackUrl !== undefined) {
        return fallbackUrl;
      }
      return slotMeta?.defaultImage || SITE_IMAGES.heroHusks;
    },
    [siteImages, siteImagesReady]
  );

  const getSectionSlotAlt = useCallback(
    (slotId: string, fallbackAlt: string): string => {
      const override = siteImages[slotId];
      if (override?.imageAlt && override.imageAlt.trim().length > 0) {
        return override.imageAlt;
      }
      return fallbackAlt;
    },
    [siteImages]
  );

  const getSectionSlotText = useCallback(
    (slotId: string, fallbackText?: string): string => {
      const override = siteImages[slotId];
      if (override?.contentText && override.contentText.trim().length > 0) {
        return override.contentText.trim();
      }
      if (fallbackText && fallbackText.trim().length > 0) {
        return fallbackText;
      }
      const slotMeta = SITE_IMAGE_SLOTS.find((s) => s.slotId === slotId);
      return slotMeta?.defaultContentText || '';
    },
    [siteImages]
  );

  const getSectionSlotParts = useCallback(
    (slotId: string, fallbackParts: string[]): string[] => {
      const raw = getSectionSlotText(slotId, fallbackParts.join('|'));
      const parts = raw.split('|').map((p) => p.trim());
      return fallbackParts.map((fallbackVal, idx) => parts[idx] || fallbackVal);
    },
    [getSectionSlotText]
  );

  const liveSiteImages = useMemo(
    () => ({
      heroHusks: getSectionSlotImage('home_hero_slide_1', SITE_IMAGES.heroHusks),
      huskChips: getSectionSlotImage('about_resource_2', SITE_IMAGES.huskChips),
      plantationBanner: getSectionSlotImage(
        'home_why_choose_secondary_1',
        SITE_IMAGES.plantationBanner
      ),
      supplyBales: getSectionSlotImage('home_process_step_3', SITE_IMAGES.supplyBales),
      preparationYard: getSectionSlotImage(
        'home_process_step_2',
        SITE_IMAGES.preparationYard
      ),
    }),
    [getSectionSlotImage]
  );

  const liveCatalogMaterials = useMemo<MaterialItem[]>(() => {
    const firestoreDocs = publishedMaterials.filter(
      (d) =>
        d.slug !== 'coconut-coir-fibre' &&
        d.id !== 'coconut-coir-fibre' &&
        !/coir\s*fib(re|er)/i.test(d.name || '')
    );
    if (firestoreDocs.length === 0) {
      return MATERIALS;
    }

    const docMap = new Map<string, MaterialAvailabilityRecord>();
    for (const d of firestoreDocs) {
      docMap.set(d.slug || d.id, d);
    }

    const merged: MaterialItem[] = [];

    for (const defaultItem of MATERIALS) {
      const override = docMap.get(defaultItem.slug);
      if (!override) {
        merged.push(defaultItem);
      } else {
        merged.push({
          id: override.slug || defaultItem.id,
          slug: override.slug || defaultItem.slug,
          name: override.name || defaultItem.name,
          category: override.category || defaultItem.category,
          filterCategory: override.filterCategory || defaultItem.filterCategory,
          shortTagline: override.shortTagline || defaultItem.shortTagline,
          description: override.description || defaultItem.description,
          keyCharacteristics:
            Array.isArray(override.keyCharacteristics) &&
            override.keyCharacteristics.length > 0
              ? override.keyCharacteristics
              : defaultItem.keyCharacteristics,
          commonApplications:
            Array.isArray(override.commonApplications) &&
            override.commonApplications.length > 0
              ? override.commonApplications
              : defaultItem.commonApplications,
          supplyFormat: override.supplyFormat || defaultItem.supplyFormat,
          MOQ: override.moq || defaultItem.MOQ,
          image: override.image || defaultItem.image,
          imageAlt: override.imageAlt || override.name || defaultItem.imageAlt,
          photoVariant: defaultItem.photoVariant,
          highlightBadge: override.highlightBadge || defaultItem.highlightBadge,
        });
      }
    }

    for (const customDoc of firestoreDocs) {
      const slug = customDoc.slug || customDoc.id;
      if (!MATERIALS.some((m) => m.slug === slug)) {
        merged.push({
          id: slug,
          slug,
          name: customDoc.name,
          category: customDoc.category,
          filterCategory: customDoc.filterCategory || 'Custom Supply',
          shortTagline:
            customDoc.shortTagline ||
            `${customDoc.category} sourced and prepared in Kurunegala, Sri Lanka.`,
          description:
            customDoc.description ||
            customDoc.leadTimeNote ||
            `${customDoc.name} prepared for B2B wholesale supply from Dambadeniya, Kurunegala.`,
          keyCharacteristics:
            Array.isArray(customDoc.keyCharacteristics) &&
            customDoc.keyCharacteristics.length > 0
              ? customDoc.keyCharacteristics
              : [
                  'Sourced from the North Western Coconut Triangle in Kurunegala',
                  'Sorted and inspected prior to dispatch',
                ],
          commonApplications:
            Array.isArray(customDoc.commonApplications) &&
            customDoc.commonApplications.length > 0
              ? customDoc.commonApplications
              : ['Commercial processing, agricultural, and wholesale B2B supply'],
          supplyFormat: customDoc.supplyFormat,
          MOQ: customDoc.moq,
          image: customDoc.image || SITE_IMAGES.heroHusks,
          imageAlt: customDoc.imageAlt || customDoc.name,
          photoVariant: 'husks',
          highlightBadge: customDoc.highlightBadge || 'Direct Plantation Supply',
        });
      }
    }

    return merged;
  }, [publishedMaterials]);

  const signInWithGoogle = useCallback(async (options?: { throwOnError?: boolean }) => {
    try {
      const signedInUser = await signInWithGooglePopup();
      setDriveConnected(hasDriveAccessToken());
      const adminOk = await verifyAdminAccess(signedInUser);
      setIsAdmin(adminOk);
      return signedInUser;
    } catch (error) {
      console.error('Google Sign-In failed:', error);
      if (options?.throwOnError) {
        throw error;
      }
      return null;
    }
  }, []);

  const purgeBase64FromFirestore = useCallback(async () => {
    const report = await cleanupLegacyBase64ImagesInFirestore(true);
    setBase64PurgeSummary(report);
    return report;
  }, []);

  const connectGoogleDrive = useCallback(async () => {
    const res = await connectGoogleDrivePopup();
    setUser(res.user);
    const adminOk = await verifyAdminAccess(res.user);
    setIsAdmin(adminOk);
    setDriveConnected(res.connected);
    return res.connected;
  }, []);

  const signOutUser = useCallback(async () => {
    await signOutFirebaseUser();
    setDriveConnected(false);
    setIsAdmin(false);
  }, []);

  const subscribeInquiries = useCallback(
    (
      onUpdate: (items: AdminInquiryRecord[]) => void,
      onError?: (err: unknown) => void
    ) => subscribeInquiriesStream(onUpdate, onError, isAdmin),
    [isAdmin]
  );

  const fetchInquiries = useCallback(
    () => fetchInquiriesList(isAdmin),
    [isAdmin]
  );

  const ensureInitialCatalogInFirestore = useCallback(
    () => ensureInitialCatalogInFirestoreIfEmpty(isAdmin),
    [isAdmin]
  );

  const resetSiteSectionImage = useCallback(
    async (slotId: string) => {
      const existing = siteImages[slotId.trim()];
      await resetSiteSectionImageRecord(slotId, existing?.imageUrl);
    },
    [siteImages]
  );

  const uploadImageToR2 = useCallback(
    async (
      file: File,
      folder: 'site-sections' | 'materials' | 'supply-updates' = 'site-sections',
      onStage?: (stage: R2UploadStage, detail?: string) => void
    ) => {
      const res = await uploadFileToR2(file, folder, onStage);
      setR2Status((prev) => ({
        ...prev,
        configured: true,
        checked: true,
        statusReason: 'connected',
      }));
      return res;
    },
    []
  );

  const uploadAndCreateSiteVideo = useCallback(
    async (params: {
      file: File;
      title: string;
      description: string;
      category: SiteVideoCategory;
      published: boolean;
      onStage?: (stage: DriveVideoUploadStage, detail?: string) => void;
      onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
    }) => {
      try {
        const res = await uploadAndCreateSiteVideoRecord(params);
        setDriveConnected(hasDriveAccessToken());
        return res;
      } catch (err) {
        setDriveConnected(hasDriveAccessToken());
        throw err;
      }
    },
    []
  );

  const deleteSiteVideo = useCallback(
    async (
      videoId: string,
      options?: { driveFileId?: string; alsoDeleteFromDrive?: boolean }
    ) => {
      try {
        await deleteSiteVideoRecord(videoId, options);
      } finally {
        setDriveConnected(hasDriveAccessToken());
      }
    },
    []
  );

  const contextValue = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      driveConnected,
      publishedMaterials,
      publishedUpdates,
      publishedVideos,
      siteImages,
      siteImagesReady,
      materialsReady,
      videosReady,
      publicSyncReady,
      r2Status,
      base64PurgeSummary,
      purgeBase64FromFirestore,
      liveCatalogMaterials,
      liveSiteImages,
      getSectionSlotImage,
      getSectionSlotAlt,
      getSectionSlotText,
      getSectionSlotParts,
      signInWithGoogle,
      connectGoogleDrive,
      signOutUser,
      submitQuotationInquiry: submitQuotationInquiryRecord,
      subscribeInquiries,
      fetchInquiries,
      updateInquiryStatus: updateInquiryStatusRecord,
      deleteInquiry: deleteInquiryRecord,
      subscribeAdminMaterials: subscribeAdminMaterialsStream,
      checkR2Status,
      uploadImageToR2,
      migrateLegacyImageToR2: migrateLegacyImageToR2Storage,
      deleteR2ImageIfOwned: deleteR2ImageIfOwnedByApp,
      saveMaterialAvailability: saveMaterialAvailabilityRecord,
      ensureInitialCatalogInFirestore,
      deleteMaterialAvailability: deleteMaterialAvailabilityRecord,
      publishAllMaterialsToFirestore: publishAllMaterialsToFirestoreRecords,
      subscribeAdminSupplyUpdates: subscribeAdminSupplyUpdatesStream,
      createSupplyUpdate: createSupplyUpdateRecord,
      updateSupplyUpdate: updateSupplyUpdateRecord,
      deleteSupplyUpdate: deleteSupplyUpdateRecord,
      saveSiteSectionImage: saveSiteSectionImageRecord,
      resetSiteSectionImage,
      subscribeAdminSiteVideos: subscribeAdminSiteVideosStream,
      uploadAndCreateSiteVideo,
      createLinkedSiteVideo: createLinkedSiteVideoRecord,
      updateSiteVideo: updateSiteVideoRecord,
      deleteSiteVideo,
    }),
    [
      user,
      authReady,
      isAdmin,
      driveConnected,
      publishedMaterials,
      publishedUpdates,
      publishedVideos,
      siteImages,
      siteImagesReady,
      materialsReady,
      videosReady,
      publicSyncReady,
      r2Status,
      base64PurgeSummary,
      purgeBase64FromFirestore,
      liveCatalogMaterials,
      liveSiteImages,
      getSectionSlotImage,
      getSectionSlotAlt,
      getSectionSlotText,
      getSectionSlotParts,
      signInWithGoogle,
      connectGoogleDrive,
      signOutUser,
      subscribeInquiries,
      fetchInquiries,
      checkR2Status,
      ensureInitialCatalogInFirestore,
      resetSiteSectionImage,
      uploadAndCreateSiteVideo,
      deleteSiteVideo,
    ]
  );

  return (
    <FirebaseContext.Provider value={contextValue}>
      {children}
    </FirebaseContext.Provider>
  );
};
