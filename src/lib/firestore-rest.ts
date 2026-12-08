import firebaseAppletConfig from '../../firebase-applet-config.json';
import type {
  MaterialAvailabilityRecord,
  SiteSectionImageRecord,
  SiteVideoRecord,
  SupplyUpdateRecord,
} from '../types';

export interface PublicStorefrontSnapshot {
  siteImages: Record<string, SiteSectionImageRecord>;
  publishedMaterials: MaterialAvailabilityRecord[];
  publishedUpdates: SupplyUpdateRecord[];
  publishedVideos: SiteVideoRecord[];
  fetchedAt: number;
  quotaExceeded?: boolean;
}

interface FirestoreFieldValue {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreFieldValue[] };
  mapValue?: { fields?: Record<string, FirestoreFieldValue> };
}

interface FirestoreRestDocument {
  name: string;
  fields?: Record<string, FirestoreFieldValue>;
}

let cachedSnapshot: PublicStorefrontSnapshot | null = null;
let lastKnownGoodSnapshot: PublicStorefrontSnapshot | null = null;
let cachedAtMs = 0;
let quotaCooldownUntilMs = 0;
let inFlightFetch: Promise<PublicStorefrontSnapshot> | null = null;

const CACHE_TTL_MS = 900_000; // 15 minutes fresh, instant invalidation on admin update
const QUOTA_COOLDOWN_MS = 300_000; // Back off 5 minutes when Firestore REST reports 429 quota exceeded

function parseFieldValue(val: FirestoreFieldValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map((item) => parseFieldValue(item));
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = parseFieldValue(v);
    }
    return out;
  }
  return undefined;
}

function parseDocument<T extends { id: string }>(doc: FirestoreRestDocument): T {
  const parts = (doc.name || '').split('/');
  const id = parts[parts.length - 1] || '';
  const parsed: Record<string, unknown> = { id };
  const fields = doc.fields || {};
  for (const [k, v] of Object.entries(fields)) {
    parsed[k] = parseFieldValue(v);
  }
  return parsed as T;
}

interface RestCollectionResult<T> {
  items: T[];
  quotaExceeded: boolean;
}

async function fetchCollectionViaRest<T extends { id: string }>(
  collectionName: 'siteImages' | 'materialAvailability' | 'supplyUpdates' | 'siteVideos',
  env?: Record<string, string | undefined>,
): Promise<RestCollectionResult<T>> {
  const projectId =
    env?.['FIREBASE_PROJECT_ID']?.trim() || firebaseAppletConfig.projectId;
  const databaseId =
    env?.['FIREBASE_DATABASE_ID']?.trim() ||
    firebaseAppletConfig.firestoreDatabaseId ||
    '(default)';
  const apiKey =
    env?.['FIREBASE_API_KEY']?.trim() || firebaseAppletConfig.apiKey;

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId,
  )}/databases/${encodeURIComponent(databaseId)}/documents:runQuery?key=${encodeURIComponent(
    apiKey,
  )}`;

  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: collectionName }],
    limit: 60,
  };

  if (
    collectionName === 'materialAvailability' ||
    collectionName === 'supplyUpdates' ||
    collectionName === 'siteVideos'
  ) {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: 'published' },
        op: 'EQUAL',
        value: { booleanValue: true },
      },
    };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ structuredQuery }),
  });

  if (res.status === 429) {
    return { items: [], quotaExceeded: true };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const isQuota =
      errText.includes('RESOURCE_EXHAUSTED') ||
      errText.toLowerCase().includes('quota');
    return { items: [], quotaExceeded: isQuota };
  }

  const rows = (await res.json()) as { document?: FirestoreRestDocument }[];
  return {
    items: rows
      .filter((row): row is { document: FirestoreRestDocument } => Boolean(row.document))
      .map((row) => parseDocument<T>(row.document)),
    quotaExceeded: false,
  };
}

async function loadFreshPublicStorefrontSnapshot(
  env?: Record<string, string | undefined>,
): Promise<PublicStorefrontSnapshot> {
  const [siteImagesRes, materialsRes, updatesRes, videosRes] = await Promise.all([
    fetchCollectionViaRest<SiteSectionImageRecord>('siteImages', env),
    fetchCollectionViaRest<MaterialAvailabilityRecord>('materialAvailability', env),
    fetchCollectionViaRest<SupplyUpdateRecord>('supplyUpdates', env),
    fetchCollectionViaRest<SiteVideoRecord>('siteVideos', env),
  ]);

  const quotaExceeded =
    siteImagesRes.quotaExceeded ||
    materialsRes.quotaExceeded ||
    updatesRes.quotaExceeded ||
    videosRes.quotaExceeded;

  if (quotaExceeded && lastKnownGoodSnapshot) {
    return {
      ...lastKnownGoodSnapshot,
      quotaExceeded: true,
    };
  }

  const siteImages: Record<string, SiteSectionImageRecord> = {};
  for (const item of siteImagesRes.items) {
    const slotKey = item.slotId || item.id;
    const url = (item.imageUrl || '').trim();
    if (!slotKey || url.startsWith('data:')) {
      continue;
    }
    if (url || item.contentText) {
      siteImages[slotKey] = item;
    }
  }

  const publishedMaterials = materialsRes.items
    .filter((m) => m.published === true)
    .map((m) => {
      const legacy = m as MaterialAvailabilityRecord & { imageUrl?: string };
      const img = (m.image || '').trim() || (legacy.imageUrl || '').trim();
      return img.startsWith('data:')
        ? { ...m, image: '' }
        : { ...m, image: img };
    })
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  const publishedUpdates = updatesRes.items
    .filter((u) => u.published === true)
    .map((u) => {
      const img = (u.image || '').trim();
      return img.startsWith('data:') ? { ...u, image: '' } : u;
    });

  const publishedVideos = videosRes.items
    .filter((v) => v.published === true && typeof v.embedUrl === 'string' && v.embedUrl.startsWith('https://drive.google.com/'))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return {
    siteImages,
    publishedMaterials,
    publishedUpdates,
    publishedVideos,
    fetchedAt: Date.now(),
    quotaExceeded,
  };
}

export async function getCachedPublicStorefrontSnapshot(
  env?: Record<string, string | undefined>,
): Promise<PublicStorefrontSnapshot> {
  const now = Date.now();
  if (cachedSnapshot && now - cachedAtMs < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  if (now < quotaCooldownUntilMs) {
    if (lastKnownGoodSnapshot) {
      return {
        ...lastKnownGoodSnapshot,
        quotaExceeded: true,
      };
    }
    return {
      siteImages: {},
      publishedMaterials: [],
      publishedUpdates: [],
      publishedVideos: [],
      fetchedAt: now,
      quotaExceeded: true,
    };
  }

  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = loadFreshPublicStorefrontSnapshot(env)
    .then((snapshot) => {
      if (snapshot.quotaExceeded) {
        quotaCooldownUntilMs = Date.now() + QUOTA_COOLDOWN_MS;
      } else {
        quotaCooldownUntilMs = 0;
        const hasData =
          Object.keys(snapshot.siteImages).length > 0 ||
          snapshot.publishedMaterials.length > 0 ||
          snapshot.publishedUpdates.length > 0 ||
          snapshot.publishedVideos.length > 0;
        if (hasData) {
          cachedSnapshot = snapshot;
          lastKnownGoodSnapshot = snapshot;
          cachedAtMs = Date.now();
        }
      }
      inFlightFetch = null;
      return snapshot;
    })
    .catch((err) => {
      inFlightFetch = null;
      if (lastKnownGoodSnapshot) {
        return lastKnownGoodSnapshot;
      }
      throw err;
    });

  return inFlightFetch;
}

export function invalidatePublicStorefrontCache(): void {
  cachedSnapshot = null;
  cachedAtMs = 0;
  quotaCooldownUntilMs = 0;
}
