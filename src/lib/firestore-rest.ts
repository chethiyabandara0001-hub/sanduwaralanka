import firebaseAppletConfig from '../../firebase-applet-config.json';
import type {
  MaterialAvailabilityRecord,
  SiteSectionImageRecord,
  SupplyUpdateRecord,
} from '../types';

export interface PublicStorefrontSnapshot {
  siteImages: Record<string, SiteSectionImageRecord>;
  publishedMaterials: MaterialAvailabilityRecord[];
  publishedUpdates: SupplyUpdateRecord[];
  fetchedAt: number;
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
let cachedAtMs = 0;
let inFlightFetch: Promise<PublicStorefrontSnapshot> | null = null;

const CACHE_TTL_MS = 30_000; // 30 seconds fresh, instant invalidation on admin update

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

async function fetchCollectionViaRest<T extends { id: string }>(
  collectionName: string,
  env?: Record<string, string | undefined>,
): Promise<T[]> {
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
  )}/databases/${encodeURIComponent(databaseId)}/documents/${encodeURIComponent(
    collectionName,
  )}?pageSize=200&key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    return [];
  }

  const data = (await res.json()) as { documents?: FirestoreRestDocument[] };
  return (data.documents || []).map((doc) => parseDocument<T>(doc));
}

async function loadFreshPublicStorefrontSnapshot(
  env?: Record<string, string | undefined>,
): Promise<PublicStorefrontSnapshot> {
  const [siteImageDocs, materialDocs, updateDocs] = await Promise.all([
    fetchCollectionViaRest<SiteSectionImageRecord>('siteImages', env),
    fetchCollectionViaRest<MaterialAvailabilityRecord>('materialAvailability', env),
    fetchCollectionViaRest<SupplyUpdateRecord>('supplyUpdates', env),
  ]);

  const siteImages: Record<string, SiteSectionImageRecord> = {};
  for (const item of siteImageDocs) {
    const slotKey = item.slotId || item.id;
    if (slotKey && (item.imageUrl || item.contentText)) {
      siteImages[slotKey] = item;
    }
  }

  const publishedMaterials = materialDocs
    .filter((m) => m.published === true)
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  const publishedUpdates = updateDocs.filter((u) => u.published === true);

  return {
    siteImages,
    publishedMaterials,
    publishedUpdates,
    fetchedAt: Date.now(),
  };
}

export async function getCachedPublicStorefrontSnapshot(
  env?: Record<string, string | undefined>,
): Promise<PublicStorefrontSnapshot> {
  const now = Date.now();
  if (cachedSnapshot && now - cachedAtMs < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = loadFreshPublicStorefrontSnapshot(env)
    .then((snapshot) => {
      cachedSnapshot = snapshot;
      cachedAtMs = Date.now();
      inFlightFetch = null;
      return snapshot;
    })
    .catch((err) => {
      inFlightFetch = null;
      if (cachedSnapshot) {
        return cachedSnapshot;
      }
      throw err;
    });

  return inFlightFetch;
}

export function invalidatePublicStorefrontCache(): void {
  cachedSnapshot = null;
  cachedAtMs = 0;
}
