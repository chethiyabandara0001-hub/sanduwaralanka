import { createHash, createHmac, randomBytes } from 'node:crypto';
import firebaseAppletConfig from '../../firebase-applet-config.json';

export interface R2StorageConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export interface R2UploadResult {
  key: string;
  url: string;
  contentType: string;
  size: number;
}

const BOOTSTRAP_ADMIN_EMAILS = [
  'chethiyabandara0001@gmail.com',
  'cnishamal@gmail.com',
  'merlinfiverr0@gmail.com',
];
const EMPTY_PAYLOAD_SHA256 =
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

export function resolveR2Config(
  env: Record<string, string | undefined> = process.env
): R2StorageConfig | null {
  const accountId = (
    env['R2_ACCOUNT_ID'] ||
    env['CLOUDFLARE_R2_ACCOUNT_ID'] ||
    ''
  ).trim();
  const accessKeyId = (
    env['R2_ACCESS_KEY_ID'] ||
    env['CLOUDFLARE_R2_ACCESS_KEY_ID'] ||
    ''
  ).trim();
  const secretAccessKey = (
    env['R2_SECRET_ACCESS_KEY'] ||
    env['CLOUDFLARE_R2_SECRET_ACCESS_KEY'] ||
    ''
  ).trim();
  const bucketName = (
    env['R2_BUCKET_NAME'] ||
    env['CLOUDFLARE_R2_BUCKET_NAME'] ||
    ''
  ).trim();
  const rawPublicBaseUrl = (
    env['R2_PUBLIC_BASE_URL'] ||
    env['CLOUDFLARE_R2_PUBLIC_BASE_URL'] ||
    env['R2_PUBLIC_URL'] ||
    env['CLOUDFLARE_R2_PUBLIC_URL'] ||
    env['R2_IMAGE_BASE_URL'] ||
    env['R2_CDN_URL'] ||
    env['R2_DEV_URL'] ||
    env['VITE_R2_PUBLIC_BASE_URL'] ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const publicBaseUrl = rawPublicBaseUrl
    ? /^https?:\/\//i.test(rawPublicBaseUrl)
      ? rawPublicBaseUrl.replace(/^http:\/\//i, 'https://')
      : `https://${rawPublicBaseUrl}`
    : '';

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return null;
  }

  const placeholders = ['YOUR_', 'REPLACE_WITH', 'EXAMPLE'];
  const values = [accountId, accessKeyId, secretAccessKey, bucketName];
  if (values.some((v) => placeholders.some((p) => v.toUpperCase().includes(p)))) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function getR2ConfigStatus(
  env: Record<string, string | undefined> = process.env
): {
  configured: boolean;
  bucketName: string;
  publicDeliveryMode: 'custom-domain' | 'app-proxy';
  publicBaseUrlConfigured: boolean;
  publicBaseUrl: string;
} {
  const cfg = resolveR2Config(env);
  if (!cfg) {
    return {
      configured: false,
      bucketName: '',
      publicDeliveryMode: 'app-proxy',
      publicBaseUrlConfigured: false,
      publicBaseUrl: '',
    };
  }
  return {
    configured: true,
    bucketName: cfg.bucketName,
    publicDeliveryMode: cfg.publicBaseUrl ? 'custom-domain' : 'app-proxy',
    publicBaseUrlConfigured: Boolean(cfg.publicBaseUrl),
    publicBaseUrl: cfg.publicBaseUrl,
  };
}

function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data, 'utf8').digest();
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  return {
    amzDate: iso,
    dateStamp: iso.slice(0, 8),
  };
}

function encodeR2ObjectKey(key: string): string {
  return key
    .split('/')
    .map((segment) =>
      encodeURIComponent(segment).replace(
        /[!'()*]/g,
        (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
      )
    )
    .join('/');
}

export function buildSignedR2Request(params: {
  method: 'PUT' | 'GET' | 'DELETE' | 'HEAD';
  config: R2StorageConfig;
  objectKey: string;
  payloadHash: string;
  contentType?: string;
  cacheControl?: string;
  now?: Date;
}): { url: string; headers: Record<string, string> } {
  const { method, config, objectKey, payloadHash, contentType, cacheControl } = params;
  const now = params.now ?? new Date();
  const { amzDate, dateStamp } = formatAmzDate(now);

  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const encodedKey = encodeR2ObjectKey(objectKey.replace(/^\/+/, ''));
  const canonicalUri = `/${encodeURIComponent(config.bucketName)}/${encodedKey}`;
  const url = `https://${host}${canonicalUri}`;

  const rawHeaders: Record<string, string> = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };

  if (contentType) {
    rawHeaders['content-type'] = contentType;
  }
  if (cacheControl) {
    rawHeaders['cache-control'] = cacheControl;
  }

  const sortedHeaderKeys = Object.keys(rawHeaders).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((k) => `${k}:${rawHeaders[k].trim()}\n`)
    .join('');
  const signedHeaders = sortedHeaderKeys.join(';');

  const canonicalRequest = [
    method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, 'auto');
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const requestHeaders: Record<string, string> = {
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
    Authorization: authorization,
  };

  if (contentType) {
    requestHeaders['Content-Type'] = contentType;
  }
  if (cacheControl) {
    requestHeaders['Cache-Control'] = cacheControl;
  }

  return { url, headers: requestHeaders };
}

export function sanitizeUploadKeySegment(value: string, fallback = 'asset'): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

export function buildR2ObjectKey(
  folder: string,
  originalFilename: string,
  contentType: string
): { objectKey: string; safeFolder: string; safeFilename: string } {
  const safeFolder = sanitizeUploadKeySegment(folder, 'site-sections');
  const baseName = sanitizeUploadKeySegment(
    originalFilename.replace(/\.[^.]+$/, ''),
    'image'
  );
  const ext =
    contentType === 'image/png'
      ? 'png'
      : contentType === 'image/webp'
        ? 'webp'
        : contentType === 'image/avif'
          ? 'avif'
          : 'jpg';

  const timestamp = Date.now();
  const suffix = randomBytes(4).toString('hex');
  const safeFilename = `${timestamp}-${suffix}-${baseName}.${ext}`;
  const objectKey = `sanduwara/${safeFolder}/${safeFilename}`;

  return { objectKey, safeFolder, safeFilename };
}

export async function uploadBufferToR2(
  params: {
    buffer: Buffer;
    contentType: string;
    folder: string;
    originalFilename: string;
  },
  env: Record<string, string | undefined> = process.env
): Promise<R2UploadResult> {
  const config = resolveR2Config(env);
  if (!config) {
    throw new Error(
      'Cloudflare R2 credentials are not configured on the server. Add CLOUDFLARE_R2_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, CLOUDFLARE_R2_SECRET_ACCESS_KEY, and CLOUDFLARE_R2_BUCKET_NAME.'
    );
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  const normalizedType = allowedTypes.includes(params.contentType)
    ? params.contentType
    : 'image/jpeg';

  const { objectKey, safeFolder, safeFilename } = buildR2ObjectKey(
    params.folder,
    params.originalFilename,
    normalizedType
  );

  const payloadHash = sha256Hex(params.buffer);
  const cacheControl = 'public, max-age=31536000, immutable';

  const signed = buildSignedR2Request({
    method: 'PUT',
    config,
    objectKey,
    payloadHash,
    contentType: normalizedType,
    cacheControl,
  });

  const response = await fetch(signed.url, {
    method: 'PUT',
    headers: {
      ...signed.headers,
      'Content-Length': String(params.buffer.byteLength),
    },
    body: new Uint8Array(params.buffer),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Cloudflare R2 upload failed (${response.status}): ${errText.slice(0, 240)}`
    );
  }

  const publicUrl = config.publicBaseUrl
    ? `${config.publicBaseUrl}/${objectKey}`
    : `/api/r2/images/${safeFolder}/${safeFilename}`;

  return {
    key: objectKey,
    url: publicUrl,
    contentType: normalizedType,
    size: params.buffer.byteLength,
  };
}

export async function getObjectFromR2(
  objectKey: string,
  env: Record<string, string | undefined> = process.env
): Promise<{
  buffer: Buffer;
  contentType: string;
  cacheControl: string;
  etag: string;
} | null> {
  const config = resolveR2Config(env);
  if (!config) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const signed = buildSignedR2Request({
    method: 'GET',
    config,
    objectKey,
    payloadHash: EMPTY_PAYLOAD_SHA256,
  });

  const response = await fetch(signed.url, {
    method: 'GET',
    headers: signed.headers,
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Cloudflare R2 GET failed with status ${response.status}`);
  }

  const arrayBuf = await response.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuf),
    contentType: response.headers.get('content-type') || 'image/jpeg',
    cacheControl:
      response.headers.get('cache-control') || 'public, max-age=31536000, immutable',
    etag: response.headers.get('etag') || '',
  };
}

export async function deleteObjectFromR2(
  objectKey: string,
  env: Record<string, string | undefined> = process.env
): Promise<boolean> {
  const config = resolveR2Config(env);
  if (!config) {
    return false;
  }

  const signed = buildSignedR2Request({
    method: 'DELETE',
    config,
    objectKey,
    payloadHash: EMPTY_PAYLOAD_SHA256,
  });

  const response = await fetch(signed.url, {
    method: 'DELETE',
    headers: signed.headers,
  });

  return response.ok || response.status === 404;
}

export async function verifyFirebaseAdminToken(
  authorizationHeader: string | undefined,
  env: Record<string, string | undefined> = process.env
): Promise<{ uid: string; email: string }> {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    throw new Error('Missing authentication token.');
  }

  const idToken = authorizationHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    throw new Error('Empty authentication token.');
  }

  const apiKey = (env['FIREBASE_API_KEY'] || firebaseAppletConfig.apiKey || '').trim();
  const projectId = (
    env['FIREBASE_PROJECT_ID'] ||
    firebaseAppletConfig.projectId ||
    ''
  ).trim();
  const databaseId = (
    env['FIREBASE_DATABASE_ID'] ||
    firebaseAppletConfig.firestoreDatabaseId ||
    '(default)'
  ).trim();

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!lookupRes.ok) {
    throw new Error('Invalid or expired Firebase authentication session.');
  }

  const lookupData = (await lookupRes.json()) as {
    users?: { localId?: string; email?: string; emailVerified?: boolean }[];
  };
  const userRecord = lookupData.users?.[0];
  if (!userRecord?.localId || !userRecord.email) {
    throw new Error('Authenticated user account could not be verified.');
  }

  const email = userRecord.email.toLowerCase();
  const uid = userRecord.localId;

  if (BOOTSTRAP_ADMIN_EMAILS.includes(email) && userRecord.emailVerified !== false) {
    return { uid, email };
  }

  const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/admins/${encodeURIComponent(uid)}`;
  const adminRes = await fetch(adminDocUrl, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!adminRes.ok) {
    throw new Error('Admin privileges required to upload or modify R2 images.');
  }

  return { uid, email };
}
