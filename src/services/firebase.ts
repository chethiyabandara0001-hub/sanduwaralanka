import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  serverTimestamp,
  doc,
  getDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  validateInquiryPayload,
  generateInquiryReference,
  type InquiryFormPayload,
  type InquiryRecord,
} from '../lib/inquiry';
import {
  type AdminInquiryRecord,
  type InquiryStatus,
  type MaterialAvailabilityRecord,
  type SiteSectionImageRecord,
  type SupplyUpdateRecord,
  prepareImageBlobForR2Upload,
  validateMaterialAvailabilityDraft,
  validateSiteSectionImageDraft,
  validateSupplyUpdateDraft,
} from '../lib/admin';
import { MATERIALS, SITE_IMAGE_SLOTS } from '../lib/catalog';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export const BOOTSTRAP_ADMIN_EMAILS = [
  'chethiyabandara0001@gmail.com',
  'cnishamal@gmail.com',
];
export const BOOTSTRAP_ADMIN_EMAIL = BOOTSTRAP_ADMIN_EMAILS[0];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(
  app,
  {
    localCache: persistentLocalCache(),
  },
  firebaseConfig.firestoreDatabaseId
);

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatTimestampIso(value: unknown): string {
  if (!value) return '';
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    try {
      return (value as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return '';
    }
  }
  if (typeof value === 'string') {
    return value;
  }
  return '';
}

export async function notifyServerStorefrontCacheInvalidate(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await fetch('/api/storefront-cache/refresh', {
      method: 'POST',
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    // Non-blocking cache refresh notice
  }
}

export async function verifyAdminAccess(currentUser: User | null): Promise<boolean> {
  if (!currentUser) {
    return false;
  }
  if (
    currentUser.email &&
    BOOTSTRAP_ADMIN_EMAILS.includes(currentUser.email.toLowerCase().trim()) &&
    currentUser.emailVerified
  ) {
    return true;
  }
  try {
    const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}

export async function signInWithGooglePopup(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function signOutFirebaseUser(): Promise<void> {
  await signOut(auth);
}

export async function submitQuotationInquiryRecord(
  payload: InquiryFormPayload,
  sourcePage = '/contact'
): Promise<{ referenceCode: string; id: string }> {
  const validationError = validateInquiryPayload(payload);
  if (validationError) {
    throw new Error(validationError);
  }

  const referenceCode = generateInquiryReference();
  const currentUser = auth.currentUser;

  const record: Omit<InquiryRecord, 'id'> & { updatedAt: unknown } = {
    referenceCode,
    fullName: payload.fullName.trim().slice(0, 120),
    companyName: payload.companyName.trim().slice(0, 140),
    countryRegion: payload.countryRegion.trim().slice(0, 100),
    email: payload.email.trim().slice(0, 160),
    phoneWhatsApp: payload.phoneWhatsApp.trim().slice(0, 40),
    productsInterested: payload.productsInterested
      .map((p) => p.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 10),
    requiredQuantity: payload.requiredQuantity.trim().slice(0, 240),
    deliveryDestination: payload.deliveryDestination.trim().slice(0, 240),
    messageSpecifications: payload.messageSpecifications.trim().slice(0, 3000),
    status: 'new',
    uid: currentUser ? currentUser.uid : null,
    sourcePage: (sourcePage.trim().startsWith('/') ? sourcePage.trim() : '/contact').slice(0, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'inquiries'), record);
    return { referenceCode, id: docRef.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'inquiries');
  }
}

export function subscribeInquiriesStream(
  onUpdate: (items: AdminInquiryRecord[]) => void,
  onError?: (err: unknown) => void,
  isAdminUser = false
): Unsubscribe {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    onUpdate([]);
    return () => undefined;
  }

  const inquiriesCol = collection(db, 'inquiries');
  const q = isAdminUser
    ? query(inquiriesCol, orderBy('createdAt', 'desc'))
    : query(
        inquiriesCol,
        where('uid', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const results: AdminInquiryRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as Omit<AdminInquiryRecord, 'id'>;
        return {
          id: docSnap.id,
          ...data,
          createdAtIso: formatTimestampIso(data.createdAt),
        };
      });
      onUpdate(results);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      try {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function fetchInquiriesList(isAdminUser = false): Promise<AdminInquiryRecord[]> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return [];
  }

  const inquiriesCol = collection(db, 'inquiries');
  const q = isAdminUser
    ? query(inquiriesCol, orderBy('createdAt', 'desc'))
    : query(
        inquiriesCol,
        where('uid', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data() as Omit<AdminInquiryRecord, 'id'>;
      return {
        id: docSnap.id,
        ...data,
        createdAtIso: formatTimestampIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatusRecord(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function deleteInquiryRecord(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}

export function subscribeAdminMaterialsStream(
  onUpdate: (items: MaterialAvailabilityRecord[]) => void
): Unsubscribe {
  const col = collection(db, 'materialAvailability');
  return onSnapshot(
    col,
    (snapshot) => {
      const existingMap = new Map<string, MaterialAvailabilityRecord>();
      for (const docSnap of snapshot.docs) {
        existingMap.set(docSnap.id, {
          id: docSnap.id,
          ...(docSnap.data() as Omit<MaterialAvailabilityRecord, 'id'>),
        });
      }

      const merged: MaterialAvailabilityRecord[] = MATERIALS.map((catalogItem) => {
        const stored = existingMap.get(catalogItem.slug);
        return {
          id: catalogItem.slug,
          slug: catalogItem.slug,
          name: stored?.name || catalogItem.name,
          category: stored?.category || catalogItem.category,
          filterCategory: stored?.filterCategory || catalogItem.filterCategory,
          shortTagline: stored?.shortTagline || catalogItem.shortTagline,
          description: stored?.description || catalogItem.description,
          keyCharacteristics:
            Array.isArray(stored?.keyCharacteristics) &&
            stored.keyCharacteristics.length > 0
              ? stored.keyCharacteristics
              : catalogItem.keyCharacteristics,
          commonApplications:
            Array.isArray(stored?.commonApplications) &&
            stored.commonApplications.length > 0
              ? stored.commonApplications
              : catalogItem.commonApplications,
          availabilityStatus: stored?.availabilityStatus || 'in-stock',
          supplyFormat: stored?.supplyFormat || catalogItem.supplyFormat,
          moq: stored?.moq || catalogItem.MOQ,
          leadTimeNote:
            stored?.leadTimeNote ??
            'Ready for scheduled dispatch from our Dambadeniya, Kurunegala yard.',
          image: stored?.image || catalogItem.image,
          imageAlt: stored?.imageAlt || catalogItem.imageAlt,
          highlightBadge: stored?.highlightBadge || catalogItem.highlightBadge,
          published: stored?.published ?? true,
          updatedAt: stored?.updatedAt,
          updatedByEmail: stored?.updatedByEmail,
        };
      });

      for (const [docId, customRecord] of existingMap.entries()) {
        if (!MATERIALS.some((m) => m.slug === docId)) {
          const legacyRecord = customRecord as MaterialAvailabilityRecord & {
            materialSlug?: string;
            shortDescription?: string;
            fullDescription?: string;
            imageUrl?: string;
            note?: string;
          };
          const resolvedSlug = customRecord.slug || legacyRecord.materialSlug || docId;
          const resolvedName = customRecord.name || resolvedSlug;
          const resolvedCategory = customRecord.category || 'Raw Material';
          merged.push({
            ...customRecord,
            id: docId,
            slug: resolvedSlug,
            name: resolvedName,
            category: resolvedCategory,
            filterCategory: customRecord.filterCategory || 'Custom Supply',
            shortTagline:
              customRecord.shortTagline ||
              legacyRecord.shortDescription ||
              `${resolvedCategory} sourced and prepared in Kurunegala, Sri Lanka.`,
            description:
              customRecord.description ||
              legacyRecord.fullDescription ||
              customRecord.leadTimeNote ||
              legacyRecord.note ||
              `${resolvedName} prepared for B2B wholesale supply from Dambadeniya, Kurunegala.`,
            keyCharacteristics:
              Array.isArray(customRecord.keyCharacteristics) &&
              customRecord.keyCharacteristics.length > 0
                ? customRecord.keyCharacteristics
                : [
                    'Sourced from the North Western Coconut Triangle in Kurunegala',
                    'Sorted and inspected prior to dispatch',
                  ],
            commonApplications:
              Array.isArray(customRecord.commonApplications) &&
              customRecord.commonApplications.length > 0
                ? customRecord.commonApplications
                : ['Commercial processing, agricultural, and wholesale B2B supply'],
            availabilityStatus: customRecord.availabilityStatus || 'in-stock',
            supplyFormat: customRecord.supplyFormat || 'Bulk bags or custom commercial lots',
            moq: customRecord.moq || 'Subject to seasonal availability',
            leadTimeNote: customRecord.leadTimeNote ?? legacyRecord.note ?? '',
            image:
              customRecord.image ||
              legacyRecord.imageUrl ||
              '/assets/images/bright_hero_husks_1796530132682.jpg',
            imageAlt: customRecord.imageAlt || resolvedName,
            highlightBadge: customRecord.highlightBadge || 'Direct Plantation Supply',
            published: customRecord.published ?? true,
          });
        }
      }

      onUpdate(merged);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'materialAvailability');
      } catch {
        // Logged
      }
    }
  );
}

async function postBinaryToR2Endpoint(params: {
  idToken: string;
  blob: Blob;
  contentType: string;
  folder: 'site-sections' | 'materials' | 'supply-updates';
  filename: string;
}): Promise<Response> {
  const sendOnce = (token: string) =>
    fetch('/api/r2/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/octet-stream',
        'X-Upload-Content-Type': params.contentType,
        'X-Upload-Folder': params.folder,
        'X-Upload-Filename': params.filename,
      },
      body: params.blob,
    });

  try {
    return await sendOnce(params.idToken);
  } catch (err) {
    // Retry once automatically on transient HTTP/3 QUIC or connection reset errors
    const freshToken = (await auth.currentUser?.getIdToken(true)) || params.idToken;
    try {
      return await sendOnce(freshToken);
    } catch {
      throw err;
    }
  }
}

export type R2UploadStage = 'optimizing' | 'uploading' | 'done';

export async function uploadFileToR2(
  file: File,
  folder: 'site-sections' | 'materials' | 'supply-updates' = 'site-sections',
  onStage?: (stage: R2UploadStage, detail?: string) => void
): Promise<{ url: string; key: string; sizeBytes?: number }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in as an administrator before uploading photos.');
  }

  onStage?.('optimizing', `Optimizing ${file.name}...`);
  const idToken = await currentUser.getIdToken();
  const prepared = await prepareImageBlobForR2Upload(file);

  const kb = Math.max(1, Math.round(prepared.blob.size / 1024));
  onStage?.('uploading', `Uploading ${prepared.filename} (${kb} KB) to Cloudflare R2...`);

  const response = await postBinaryToR2Endpoint({
    idToken,
    blob: prepared.blob,
    contentType: prepared.contentType,
    folder,
    filename: prepared.filename,
  });

  if (response.status === 405) {
    throw new Error(
      'The /api/r2/upload endpoint returned 405 (Method Not Allowed). Make sure the app is running with its API server or Cloudflare Pages Functions active.'
    );
  }

  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    key?: string;
    size?: number;
    sizeBytes?: number;
    error?: string;
  };

  if (!response.ok || !payload.url) {
    throw new Error(
      payload.error || `Cloudflare R2 upload failed (${response.status}).`
    );
  }

  onStage?.('done', `Stored in Cloudflare R2 (${kb} KB)`);

  return {
    url: payload.url,
    key: payload.key || '',
    sizeBytes: payload.size ?? payload.sizeBytes ?? prepared.blob.size,
  };
}

export async function migrateLegacyImageToR2Storage(
  imageUrl: string,
  folder: 'site-sections' | 'materials' | 'supply-updates',
  filenameHint: string
): Promise<string> {
  const trimmed = (imageUrl || '').trim();
  if (!trimmed) {
    return trimmed;
  }

  if (
    trimmed.startsWith('/api/r2/images/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.includes('.r2.dev/') ||
    trimmed.includes('r2.cloudflarestorage.com')
  ) {
    return trimmed;
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    return trimmed;
  }

  if (!trimmed.startsWith('data:image/')) {
    return trimmed;
  }

  const res = await fetch(trimmed);
  const blob = await res.blob();

  const idToken = await currentUser.getIdToken();
  const contentType = blob.type || 'image/jpeg';
  const ext = contentType.includes('webp')
    ? 'webp'
    : contentType.includes('png')
      ? 'png'
      : 'jpg';
  const cleanHint =
    filenameHint
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'image';

  const uploadRes = await postBinaryToR2Endpoint({
    idToken,
    blob,
    contentType,
    folder,
    filename: `${cleanHint}.${ext}`,
  });

  if (!uploadRes.ok) {
    const errPayload = (await uploadRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(
      errPayload.error ||
        `Failed to store image in Cloudflare R2 (${uploadRes.status}).`
    );
  }

  const data = (await uploadRes.json()) as { url?: string };
  return data.url || trimmed;
}

export async function deleteR2ImageIfOwnedByApp(imageUrl: string | undefined): Promise<void> {
  if (!imageUrl || !imageUrl.startsWith('/api/r2/images/')) {
    return;
  }
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return;
  }
  try {
    const idToken = await currentUser.getIdToken();
    await fetch(imageUrl, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
  } catch {
    // Non-blocking cleanup
  }
}

export async function saveMaterialAvailabilityRecord(
  record: MaterialAvailabilityRecord
): Promise<void> {
  const validationError = validateMaterialAvailabilityDraft(record);
  if (validationError) {
    throw new Error(validationError);
  }

  const slug = record.slug.trim().slice(0, 80);
  const r2ImageUrl = await migrateLegacyImageToR2Storage(
    record.image || '/assets/images/bright_hero_husks_1796530132682.jpg',
    'materials',
    slug
  );

  try {
    const slugTrimmed = slug;

    await setDoc(doc(db, 'materialAvailability', slugTrimmed), {
      slug: slugTrimmed,
      name: record.name.trim().slice(0, 140),
      category: record.category.trim().slice(0, 120),
      filterCategory: record.filterCategory || 'Coconut Husks',
      shortTagline: (
        record.shortTagline?.trim() ||
        `${record.category.trim()} sourced from Kurunegala, Sri Lanka.`
      ).slice(0, 320),
      description: (
        record.description?.trim() ||
        record.leadTimeNote.trim() ||
        `${record.name.trim()} available for wholesale supply from Dambadeniya, Kurunegala.`
      ).slice(0, 2000),
      keyCharacteristics:
        Array.isArray(record.keyCharacteristics) && record.keyCharacteristics.length > 0
          ? record.keyCharacteristics
              .map((item) => item.trim().slice(0, 220))
              .filter(Boolean)
              .slice(0, 8)
          : [
              'Sourced from the North Western Coconut Triangle in Kurunegala',
              'Sorted and inspected prior to dispatch',
            ],
      commonApplications:
        Array.isArray(record.commonApplications) && record.commonApplications.length > 0
          ? record.commonApplications
              .map((item) => item.trim().slice(0, 220))
              .filter(Boolean)
              .slice(0, 8)
          : ['Commercial processing, agricultural, and wholesale B2B supply'],
      availabilityStatus: record.availabilityStatus,
      supplyFormat: record.supplyFormat.trim().slice(0, 300),
      moq: record.moq.trim().slice(0, 200),
      leadTimeNote: record.leadTimeNote.trim().slice(0, 400),
      image: r2ImageUrl,
      imageAlt: (record.imageAlt || record.name).trim().slice(0, 220),
      highlightBadge: (record.highlightBadge || 'Direct Plantation Supply')
        .trim()
        .slice(0, 90),
      published: Boolean(record.published),
      updatedAt: serverTimestamp(),
    });
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `materialAvailability/${slug}`);
  }
}

export async function ensureInitialCatalogInFirestoreIfEmpty(isAdminUser: boolean): Promise<void> {
  if (!isAdminUser) {
    return;
  }
  try {
    const snap = await getDocs(collection(db, 'materialAvailability'));
    if (!snap.empty) {
      return;
    }
    for (const item of MATERIALS) {
      await saveMaterialAvailabilityRecord({
        id: item.slug,
        slug: item.slug,
        name: item.name,
        category: item.category,
        filterCategory: item.filterCategory,
        shortTagline: item.shortTagline,
        description: item.description,
        keyCharacteristics: [...item.keyCharacteristics],
        commonApplications: [...item.commonApplications],
        availabilityStatus: 'in-stock',
        supplyFormat: item.supplyFormat,
        moq: item.MOQ,
        leadTimeNote:
          'Ready for scheduled dispatch from our Dambadeniya, Kurunegala yard.',
        image: item.image,
        imageAlt: item.imageAlt,
        highlightBadge: item.highlightBadge,
        published: true,
      });
    }
  } catch {
    // Non-blocking seed
  }
}

export async function deleteMaterialAvailabilityRecord(slug: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'materialAvailability', slug));
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `materialAvailability/${slug}`);
  }
}

export async function publishAllMaterialsToFirestoreRecords(
  records: MaterialAvailabilityRecord[]
): Promise<void> {
  for (const record of records) {
    await saveMaterialAvailabilityRecord(record);
  }
}

export function subscribeAdminSupplyUpdatesStream(
  onUpdate: (items: SupplyUpdateRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'supplyUpdates'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SupplyUpdateRecord[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<SupplyUpdateRecord, 'id'>),
      }));
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'supplyUpdates');
      } catch {
        // Logged
      }
    }
  );
}

export async function createSupplyUpdateRecord(draft: {
  title: string;
  category: string;
  summary: string;
  availabilityNote: string;
  image?: string;
  imageAlt?: string;
  published: boolean;
}): Promise<string> {
  const validationError = validateSupplyUpdateDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const r2ImageUrl = draft.image?.trim()
    ? await migrateLegacyImageToR2Storage(draft.image.trim(), 'supply-updates', draft.title)
    : '';

  try {
    const docRef = await addDoc(collection(db, 'supplyUpdates'), {
      title: draft.title.trim().slice(0, 160),
      category: draft.category.trim().slice(0, 100),
      summary: draft.summary.trim().slice(0, 1500),
      availabilityNote: draft.availabilityNote.trim().slice(0, 300),
      image: r2ImageUrl,
      imageAlt: r2ImageUrl ? (draft.imageAlt || draft.title).trim().slice(0, 220) : '',
      published: Boolean(draft.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await notifyServerStorefrontCacheInvalidate();
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'supplyUpdates');
  }
}

export async function updateSupplyUpdateRecord(
  updateId: string,
  patch: Partial<
    Pick<
      SupplyUpdateRecord,
      'title' | 'category' | 'summary' | 'availabilityNote' | 'published'
    >
  >
): Promise<void> {
  try {
    const sanitizedPatch: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof patch.title === 'string') {
      sanitizedPatch['title'] = patch.title.trim().slice(0, 160);
    }
    if (typeof patch.category === 'string') {
      sanitizedPatch['category'] = patch.category.trim().slice(0, 100);
    }
    if (typeof patch.summary === 'string') {
      sanitizedPatch['summary'] = patch.summary.trim().slice(0, 1500);
    }
    if (typeof patch.availabilityNote === 'string') {
      sanitizedPatch['availabilityNote'] = patch.availabilityNote.trim().slice(0, 300);
    }
    if (typeof patch.published === 'boolean') {
      sanitizedPatch['published'] = patch.published;
    }

    await updateDoc(doc(db, 'supplyUpdates', updateId), sanitizedPatch);
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `supplyUpdates/${updateId}`);
  }
}

export async function deleteSupplyUpdateRecord(updateId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'supplyUpdates', updateId));
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `supplyUpdates/${updateId}`);
  }
}

export async function saveSiteSectionImageRecord(draft: {
  slotId: string;
  page: string;
  section: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  contentText?: string;
  allowEmptyImage?: boolean;
}): Promise<void> {
  const slotMeta = SITE_IMAGE_SLOTS.find((s) => s.slotId === draft.slotId.trim());
  const validationError = validateSiteSectionImageDraft({
    ...draft,
    allowEmptyImage: draft.allowEmptyImage ?? slotMeta?.allowEmptyImage,
  });
  if (validationError) {
    throw new Error(validationError);
  }

  const slotId = draft.slotId.trim().slice(0, 80);
  const r2ImageUrl = draft.imageUrl.trim()
    ? await migrateLegacyImageToR2Storage(draft.imageUrl.trim(), 'site-sections', slotId)
    : '';

  try {
    await setDoc(doc(db, 'siteImages', slotId), {
      slotId,
      page: draft.page.trim(),
      section: draft.section.trim().slice(0, 140),
      title: draft.title.trim().slice(0, 240),
      imageUrl: r2ImageUrl,
      imageAlt: draft.imageAlt.trim().slice(0, 240),
      contentText: (draft.contentText ?? '').trim().slice(0, 3500),
      updatedAt: serverTimestamp(),
    });
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `siteImages/${slotId}`);
  }
}

export async function resetSiteSectionImageRecord(
  slotId: string,
  previousImageUrl?: string
): Promise<void> {
  const cleanId = slotId.trim();
  try {
    if (previousImageUrl) {
      await deleteR2ImageIfOwnedByApp(previousImageUrl);
    }
    await deleteDoc(doc(db, 'siteImages', cleanId));
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `siteImages/${cleanId}`);
  }
}
