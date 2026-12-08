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
  persistentMultipleTabManager,
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  getDocs,
  getDocFromServer,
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
  type SiteVideoCategory,
  type SiteVideoRecord,
  type SupplyUpdateRecord,
  prepareImageBlobForR2Upload,
  validateMaterialAvailabilityDraft,
  validateSiteSectionImageDraft,
  validateSiteVideoDraft,
  validateSupplyUpdateDraft,
} from '../lib/admin';
import {
  SCOPES,
  buildGoogleDriveVideoUrls,
  clearDriveAccessToken,
  deleteVideoFromGoogleDrive,
  extractGoogleDriveFileId,
  hasDriveAccessToken,
  setDriveAccessToken,
  uploadVideoToGoogleDrive,
  type DriveVideoUploadStage,
} from './google-drive';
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
  'merlinfiverr0@gmail.com',
];
export const BOOTSTRAP_ADMIN_EMAIL = BOOTSTRAP_ADMIN_EMAILS[0];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(
  app,
  typeof window !== 'undefined'
    ? {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
        experimentalForceLongPolling: true,
      }
    : {},
  firebaseConfig.firestoreDatabaseId
);

export async function testConnection(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    const msg =
      error instanceof Error ? error.message.toLowerCase() : String(error ?? '').toLowerCase();
    if (msg.includes('the client is offline') || msg.includes('unavailable')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}
void testConnection();

export function isFirestoreQuotaError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code.includes('resource-exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota exceeded') ||
    msg.includes('free daily')
  );
}

export function isFirestoreUnavailableError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code.includes('unavailable') ||
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('failed to fetch') ||
    msg.includes('network error')
  );
}

export function notifyFirestoreQuotaExceeded(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('firestore-quota-exceeded'));
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isFirestoreQuotaError(error)) {
    notifyFirestoreQuotaExceeded();
    const rawMsg = error instanceof Error ? error.message : String(error);
    console.warn(`Firestore daily quota exceeded on ${operationType} (${path ?? 'unknown'}).`);
    throw new Error(rawMsg);
  }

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
  } finally {
    window.dispatchEvent(new CustomEvent('storefront-cache-invalidated'));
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

function createBasicGoogleAuthProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

function createGoogleDriveOAuthProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of SCOPES) {
    provider.addScope(scope);
  }
  const params: Record<string, string> = { prompt: 'consent' };
  if (auth.currentUser?.email) {
    params.login_hint = auth.currentUser.email;
  }
  provider.setCustomParameters(params);
  return provider;
}

function formatGoogleAuthError(error: unknown, context: 'signin' | 'drive'): Error {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error || '');
  const combined = `${code} ${msg}`.toLowerCase();

  if (combined.includes('popup-closed-by-user')) {
    return new Error(
      context === 'drive'
        ? 'Google Drive authorization window was closed before finishing. Please try again and allow Drive access.'
        : 'Google sign-in window was closed before completing login.'
    );
  }
  if (combined.includes('popup-blocked')) {
    return new Error(
      'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.'
    );
  }
  if (
    combined.includes('access_denied') ||
    combined.includes('verification') ||
    combined.includes('403') ||
    combined.includes('tester')
  ) {
    return new Error(
      'Google blocked Drive authorization because the OAuth consent screen is in Testing mode (Error 403: access_denied). Ask the project owner to add your Gmail address as a Test User in Google Cloud Console, or use the "Paste Drive Link" tab right away.'
    );
  }
  return error instanceof Error ? error : new Error(msg || 'Google authentication failed.');
}

export async function signInWithGooglePopup(): Promise<User | null> {
  try {
    const provider = createBasicGoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (error) {
    throw formatGoogleAuthError(error, 'signin');
  }
}

export async function connectGoogleDrivePopup(): Promise<{
  user: User;
  connected: boolean;
}> {
  try {
    const provider = createGoogleDriveOAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const oauthCred = GoogleAuthProvider.credentialFromResult(result);
    if (!oauthCred?.accessToken) {
      throw new Error(
        'Google did not return a Drive access token. Please allow Google Drive permission in the sign-in window.'
      );
    }
    setDriveAccessToken(oauthCred.accessToken);
    return {
      user: result.user,
      connected: hasDriveAccessToken(),
    };
  } catch (error) {
    throw formatGoogleAuthError(error, 'drive');
  }
}

export async function signOutFirebaseUser(): Promise<void> {
  clearDriveAccessToken();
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
    ? query(inquiriesCol, orderBy('createdAt', 'desc'), limit(100))
    : query(
        inquiriesCol,
        where('uid', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(100)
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
      if (isFirestoreQuotaError(error)) {
        notifyFirestoreQuotaExceeded();
        return;
      }
      if (isFirestoreUnavailableError(error)) {
        console.warn('Inquiries live stream temporarily offline; using cached state.');
        return;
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
    ? query(inquiriesCol, orderBy('createdAt', 'desc'), limit(100))
    : query(
        inquiriesCol,
        where('uid', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(100)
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
    if (isFirestoreQuotaError(error)) {
      notifyFirestoreQuotaExceeded();
      return [];
    }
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
  const col = query(collection(db, 'materialAvailability'), limit(100));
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
            image: (() => {
              const candidate =
                (customRecord.image && !customRecord.image.trim().startsWith('data:')
                  ? customRecord.image
                  : '') ||
                (legacyRecord.imageUrl && !legacyRecord.imageUrl.trim().startsWith('data:')
                  ? legacyRecord.imageUrl
                  : '');
              return candidate || '/assets/images/bright_hero_husks_1796530132682.jpg';
            })(),
            imageAlt: customRecord.imageAlt || resolvedName,
            highlightBadge: customRecord.highlightBadge || 'Direct Plantation Supply',
            published: customRecord.published ?? true,
          });
        }
      }

      onUpdate(merged);
    },
    (error) => {
      if (isFirestoreQuotaError(error)) {
        notifyFirestoreQuotaExceeded();
        return;
      }
      if (isFirestoreUnavailableError(error)) {
        console.warn('Materials admin stream temporarily offline; using cached state.');
        return;
      }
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

function assertNoBase64DataUri(value: string, contextLabel: string): void {
  if (value.trim().toLowerCase().startsWith('data:')) {
    throw new Error(
      `Base64 images are forbidden in Firestore (${contextLabel}). Upload the image to Cloudflare R2 first.`
    );
  }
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

  if (!trimmed.toLowerCase().startsWith('data:')) {
    return trimmed;
  }

  if (!trimmed.toLowerCase().startsWith('data:image/')) {
    throw new Error('Inline data URIs cannot be saved to Firestore.');
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Administrator sign-in is required to upload photos to Cloudflare R2.');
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
  if (!data.url || data.url.trim().toLowerCase().startsWith('data:')) {
    throw new Error('Cloudflare R2 did not return a valid hosted image URL.');
  }
  return data.url.trim();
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
  assertNoBase64DataUri(r2ImageUrl, `materialAvailability/${slug}`);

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

const CATALOG_SEEDED_KEY = 'sanduwara_catalog_seeded_v1';

export async function ensureInitialCatalogInFirestoreIfEmpty(isAdminUser: boolean): Promise<void> {
  if (!isAdminUser) {
    return;
  }
  if (typeof window !== 'undefined' && localStorage.getItem(CATALOG_SEEDED_KEY) === '1') {
    return;
  }
  try {
    const snap = await getDocs(query(collection(db, 'materialAvailability'), limit(1)));
    if (!snap.empty) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(CATALOG_SEEDED_KEY, '1');
      }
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
    if (typeof window !== 'undefined') {
      localStorage.setItem(CATALOG_SEEDED_KEY, '1');
    }
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      notifyFirestoreQuotaExceeded();
    }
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
  const q = query(collection(db, 'supplyUpdates'), orderBy('createdAt', 'desc'), limit(100));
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
      if (isFirestoreQuotaError(error)) {
        notifyFirestoreQuotaExceeded();
        return;
      }
      if (isFirestoreUnavailableError(error)) {
        console.warn('Supply updates stream temporarily offline; using cached state.');
        return;
      }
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
  if (r2ImageUrl) {
    assertNoBase64DataUri(r2ImageUrl, 'supplyUpdates');
  }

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
  if (r2ImageUrl) {
    assertNoBase64DataUri(r2ImageUrl, `siteImages/${slotId}`);
  }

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

export function subscribeAdminSiteVideosStream(
  onUpdate: (items: SiteVideoRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'siteVideos'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SiteVideoRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as Omit<SiteVideoRecord, 'id'>;
        return {
          id: docSnap.id,
          ...data,
          createdAtIso: formatTimestampIso(data.createdAt),
        };
      });
      onUpdate(items);
    },
    (error) => {
      if (isFirestoreQuotaError(error)) {
        notifyFirestoreQuotaExceeded();
        return;
      }
      if (isFirestoreUnavailableError(error)) {
        console.warn('Site videos stream temporarily offline; using cached state.');
        return;
      }
      try {
        handleFirestoreError(error, OperationType.LIST, 'siteVideos');
      } catch {
        // Logged
      }
    }
  );
}

export async function uploadAndCreateSiteVideoRecord(params: {
  file: File;
  title: string;
  description: string;
  category: SiteVideoCategory;
  published: boolean;
  onStage?: (stage: DriveVideoUploadStage, detail?: string) => void;
  onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
}): Promise<{ id: string; driveFileId: string; sharingWarning?: string }> {
  const titleTrimmed = (params.title || params.file.name.replace(/\.[^.]+$/, '')).trim().slice(0, 140);
  const descTrimmed = (params.description || '').trim().slice(0, 600);

  if (titleTrimmed.length < 2) {
    throw new Error('Please enter a video title (at least 2 characters).');
  }

  const uploaded = await uploadVideoToGoogleDrive(params.file, {
    title: titleTrimmed,
    onStage: params.onStage,
    onProgress: params.onProgress,
  });

  params.onStage?.('saving', 'Saving published video entry to website catalog...');

  const draftError = validateSiteVideoDraft({
    title: titleTrimmed,
    description: descTrimmed,
    category: params.category,
    driveFileId: uploaded.driveFileId,
  });
  if (draftError) {
    throw new Error(draftError);
  }

  try {
    const docRef = await addDoc(collection(db, 'siteVideos'), {
      title: titleTrimmed,
      description: descTrimmed,
      category: params.category,
      driveFileId: uploaded.driveFileId,
      embedUrl: uploaded.embedUrl,
      driveViewUrl: uploaded.driveViewUrl,
      mimeType: uploaded.mimeType,
      fileSizeBytes: uploaded.fileSizeBytes,
      published: Boolean(params.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await notifyServerStorefrontCacheInvalidate();
    params.onStage?.('done', 'Video uploaded to Google Drive and published!');
    return {
      id: docRef.id,
      driveFileId: uploaded.driveFileId,
      sharingWarning: uploaded.sharingWarning,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'siteVideos');
  }
}

export async function createLinkedSiteVideoRecord(draft: {
  title: string;
  description: string;
  category: SiteVideoCategory;
  driveUrlOrId: string;
  published: boolean;
}): Promise<string> {
  const driveFileId = extractGoogleDriveFileId(draft.driveUrlOrId) || '';
  const validationError = validateSiteVideoDraft({
    title: draft.title,
    description: draft.description,
    category: draft.category,
    driveFileId,
  });
  if (validationError) {
    throw new Error(validationError);
  }

  const urls = buildGoogleDriveVideoUrls(driveFileId);
  try {
    const docRef = await addDoc(collection(db, 'siteVideos'), {
      title: draft.title.trim().slice(0, 140),
      description: (draft.description || '').trim().slice(0, 600),
      category: draft.category,
      driveFileId: urls.driveFileId,
      embedUrl: urls.embedUrl,
      driveViewUrl: urls.driveViewUrl,
      mimeType: 'video/mp4',
      fileSizeBytes: 0,
      published: Boolean(draft.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await notifyServerStorefrontCacheInvalidate();
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'siteVideos');
  }
}

export async function updateSiteVideoRecord(
  videoId: string,
  patch: Partial<Pick<SiteVideoRecord, 'title' | 'description' | 'category' | 'published'>>
): Promise<void> {
  try {
    const sanitized: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof patch.title === 'string') {
      sanitized['title'] = patch.title.trim().slice(0, 140);
    }
    if (typeof patch.description === 'string') {
      sanitized['description'] = patch.description.trim().slice(0, 600);
    }
    if (patch.category) {
      sanitized['category'] = patch.category;
    }
    if (typeof patch.published === 'boolean') {
      sanitized['published'] = patch.published;
    }
    await updateDoc(doc(db, 'siteVideos', videoId), sanitized);
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `siteVideos/${videoId}`);
  }
}

export async function deleteSiteVideoRecord(
  videoId: string,
  options?: { driveFileId?: string; alsoDeleteFromDrive?: boolean }
): Promise<void> {
  if (options?.alsoDeleteFromDrive && options.driveFileId) {
    await deleteVideoFromGoogleDrive(options.driveFileId);
  }
  try {
    await deleteDoc(doc(db, 'siteVideos', videoId));
    await notifyServerStorefrontCacheInvalidate();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `siteVideos/${videoId}`);
  }
}

const LEGACY_BASE64_CLEANED_KEY = 'sanduwara_base64_cleaned_v2';
const LEGACY_SITE_IMAGE_FIELDS = [
  'sectionLabel',
  'kicker',
  'subtitle',
  'ctaLabel',
  'badgeText',
];

export interface Base64CleanupReport {
  deletedCount: number;
  cleanedCount: number;
  remainingCount: number;
  error?: string;
}

function hasAnyDataUriValue(value: unknown, depth = 0): boolean {
  if (depth > 6 || value === null || value === undefined) {
    return false;
  }
  if (typeof value === 'string') {
    return value.trim().toLowerCase().startsWith('data:');
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasAnyDataUriValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some((entry) =>
      hasAnyDataUriValue(entry, depth + 1)
    );
  }
  return false;
}

function purgeBase64FromLocalStorageCache(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('sanduwara_base64_cleaned_v1');

    const rawImages = localStorage.getItem('sanduwara_site_images');
    if (rawImages) {
      const parsed = JSON.parse(rawImages) as Record<string, { imageUrl?: string }>;
      if (parsed && typeof parsed === 'object') {
        const cleaned: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (v && !hasAnyDataUriValue(v)) {
            cleaned[k] = v;
          }
        }
        localStorage.setItem('sanduwara_site_images', JSON.stringify(cleaned));
      }
    }

    const rawMats = localStorage.getItem('sanduwara_materials');
    if (rawMats) {
      const parsed = JSON.parse(rawMats) as { image?: string }[];
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map((item) =>
          item?.image?.trim().toLowerCase().startsWith('data:')
            ? { ...item, image: '' }
            : item
        );
        localStorage.setItem('sanduwara_materials', JSON.stringify(cleaned));
      }
    }
  } catch {
    // Ignore localStorage parse failures
  }
}

export async function cleanupLegacyBase64ImagesInFirestore(
  force = false
): Promise<Base64CleanupReport> {
  purgeBase64FromLocalStorageCache();

  if (
    !force &&
    typeof window !== 'undefined' &&
    localStorage.getItem(LEGACY_BASE64_CLEANED_KEY) === '1'
  ) {
    return { deletedCount: 0, cleanedCount: 0, remainingCount: 0 };
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    return {
      deletedCount: 0,
      cleanedCount: 0,
      remainingCount: 0,
      error: 'Administrator sign-in is required to purge Firestore records.',
    };
  }

  let deletedCount = 0;
  let cleanedCount = 0;
  let remainingCount = 0;
  const activeSlotIds = new Set(SITE_IMAGE_SLOTS.map((s) => s.slotId));

  try {
    const [imgSnap, matSnap, upSnap, vidSnap] = await Promise.all([
      getDocs(query(collection(db, 'siteImages'), limit(100))),
      getDocs(query(collection(db, 'materialAvailability'), limit(100))),
      getDocs(query(collection(db, 'supplyUpdates'), limit(100))),
      getDocs(query(collection(db, 'siteVideos'), limit(100))),
    ]);

    for (const docSnap of imgSnap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      const hasLegacyFields = LEGACY_SITE_IMAGE_FIELDS.some((k) => k in data);
      const hasBase64 = hasAnyDataUriValue(data);
      const isUnusedLegacySlot = !activeSlotIds.has(docSnap.id) && (hasBase64 || hasLegacyFields);

      if (hasBase64 || isUnusedLegacySlot) {
        try {
          await deleteDoc(doc(db, 'siteImages', docSnap.id));
          deletedCount++;
        } catch {
          if (hasBase64) remainingCount++;
        }
      }
    }

    for (const docSnap of matSnap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      if (hasAnyDataUriValue(data)) {
        try {
          await deleteDoc(doc(db, 'materialAvailability', docSnap.id));
          deletedCount++;
        } catch {
          remainingCount++;
        }
      }
    }

    for (const docSnap of upSnap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      if (hasAnyDataUriValue(data)) {
        let handled = false;
        const canClearImage =
          typeof data.image === 'string' &&
          data.image.trim().toLowerCase().startsWith('data:') &&
          !hasAnyDataUriValue({ ...data, image: '' });
        if (canClearImage) {
          try {
            await updateDoc(doc(db, 'supplyUpdates', docSnap.id), {
              image: '',
              imageAlt: '',
              updatedAt: serverTimestamp(),
            });
            cleanedCount++;
            handled = true;
          } catch {
            // Fall through to deleteDoc if document schema doesn't match strict rules
          }
        }
        if (!handled) {
          try {
            await deleteDoc(doc(db, 'supplyUpdates', docSnap.id));
            deletedCount++;
          } catch {
            remainingCount++;
          }
        }
      }
    }

    for (const docSnap of vidSnap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      if (hasAnyDataUriValue(data)) {
        try {
          await deleteDoc(doc(db, 'siteVideos', docSnap.id));
          deletedCount++;
        } catch {
          remainingCount++;
        }
      }
    }

    if (deletedCount > 0 || cleanedCount > 0) {
      await notifyServerStorefrontCacheInvalidate();
    }

    if (typeof window !== 'undefined' && remainingCount === 0) {
      localStorage.setItem(LEGACY_BASE64_CLEANED_KEY, '1');
    }

    return { deletedCount, cleanedCount, remainingCount };
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      notifyFirestoreQuotaExceeded();
    }
    return {
      deletedCount,
      cleanedCount,
      remainingCount,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function fetchPublicStorefrontFallback(): Promise<{
  materials: MaterialAvailabilityRecord[];
  updates: SupplyUpdateRecord[];
  siteImages: Record<string, { id: string; slotId: string; page: string; section: string; title: string; imageUrl: string; imageAlt: string; contentText?: string }>;
  videos: SiteVideoRecord[];
  quotaExceeded: boolean;
  fetchedOk: {
    materials: boolean;
    updates: boolean;
    siteImages: boolean;
    videos: boolean;
  };
}> {
  let quotaExceeded = false;

  const matQuery = query(
    collection(db, 'materialAvailability'),
    where('published', '==', true),
    limit(60)
  );
  const updatesQuery = query(
    collection(db, 'supplyUpdates'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
    limit(40)
  );
  const imagesQuery = query(collection(db, 'siteImages'), limit(60));
  const videosQuery = query(
    collection(db, 'siteVideos'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
    limit(30)
  );

  const [matRes, upRes, imgRes, vidRes] = await Promise.allSettled([
    getDocs(matQuery),
    getDocs(updatesQuery),
    getDocs(imagesQuery),
    getDocs(videosQuery),
  ]);

  const materials: MaterialAvailabilityRecord[] = [];
  if (matRes.status === 'fulfilled') {
    for (const docSnap of matRes.value.docs) {
      const data = docSnap.data() as Omit<MaterialAvailabilityRecord, 'id'> & {
        imageUrl?: string;
      };
      const img = data.image || data.imageUrl || '';
      materials.push({
        id: docSnap.id,
        ...data,
        image: img.startsWith('data:') ? '' : img,
      });
    }
    materials.sort((a, b) => a.name.localeCompare(b.name));
  } else if (isFirestoreQuotaError(matRes.reason)) {
    quotaExceeded = true;
  }

  const updates: SupplyUpdateRecord[] = [];
  if (upRes.status === 'fulfilled') {
    for (const docSnap of upRes.value.docs) {
      const data = docSnap.data() as Omit<SupplyUpdateRecord, 'id'>;
      updates.push({
        id: docSnap.id,
        ...data,
        image: data.image?.startsWith('data:') ? '' : data.image,
      });
    }
  } else if (isFirestoreQuotaError(upRes.reason)) {
    quotaExceeded = true;
  }

  const siteImages: Record<string, { id: string; slotId: string; page: string; section: string; title: string; imageUrl: string; imageAlt: string; contentText?: string }> = {};
  if (imgRes.status === 'fulfilled') {
    for (const docSnap of imgRes.value.docs) {
      const data = docSnap.data() as {
        slotId?: string;
        page?: string;
        section?: string;
        title?: string;
        imageUrl?: string;
        imageAlt?: string;
        contentText?: string;
      };
      const slotKey = data.slotId || docSnap.id;
      const url = (data.imageUrl || '').trim();
      if (slotKey && !url.startsWith('data:') && (url || data.contentText)) {
        siteImages[slotKey] = {
          id: docSnap.id,
          slotId: slotKey,
          page: data.page || 'Home',
          section: data.section || '',
          title: data.title || '',
          imageUrl: url,
          imageAlt: data.imageAlt || '',
          contentText: data.contentText,
        };
      }
    }
  } else if (isFirestoreQuotaError(imgRes.reason)) {
    quotaExceeded = true;
  }

  const videos: SiteVideoRecord[] = [];
  if (vidRes.status === 'fulfilled') {
    for (const docSnap of vidRes.value.docs) {
      videos.push({
        id: docSnap.id,
        ...(docSnap.data() as Omit<SiteVideoRecord, 'id'>),
      });
    }
  } else if (isFirestoreQuotaError(vidRes.reason)) {
    quotaExceeded = true;
  }

  if (quotaExceeded) {
    notifyFirestoreQuotaExceeded();
  }

  return {
    materials,
    updates,
    siteImages,
    videos,
    quotaExceeded,
    fetchedOk: {
      materials: matRes.status === 'fulfilled',
      updates: upRes.status === 'fulfilled',
      siteImages: imgRes.status === 'fulfilled',
      videos: vidRes.status === 'fulfilled',
    },
  };
}
