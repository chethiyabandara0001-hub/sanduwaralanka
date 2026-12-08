import {
  CloudflarePagesEnv,
  corsPreflightResponse,
  deleteEdgeObjectFromR2,
  getEdgeObjectFromR2,
  getEdgeR2Status,
  isValidR2Category,
  isValidR2ObjectKey,
  jsonResponse,
  putEdgeObjectToR2,
  R2_MAX_IMAGE_BYTES,
  R2_MIN_IMAGE_BYTES,
  verifyEdgeFirebaseAdminToken,
} from './r2-edge';
import {
  getCachedPublicStorefrontSnapshot,
  invalidatePublicStorefrontCache,
} from '../src/lib/firestore-rest';

export interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface CloudflareWorkerEnv extends CloudflarePagesEnv {
  ASSETS?: AssetsFetcher;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_DATABASE_ID?: string;
  FIREBASE_API_KEY?: string;
}

async function handleR2Upload(
  request: Request,
  env: CloudflareWorkerEnv,
): Promise<Response> {
  const status = getEdgeR2Status(env);
  if (!status.configured) {
    return jsonResponse(
      {
        error:
          'Cloudflare R2 storage is not configured on this Worker. Bind an R2 bucket as R2_BUCKET or set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME.',
      },
      503,
    );
  }

  const authResult = await verifyEdgeFirebaseAdminToken(
    request.headers.get('authorization'),
  );
  if (!authResult.authorized) {
    return jsonResponse(
      { error: authResult.reason ?? 'Administrator authorization required.' },
      401,
    );
  }

  const requestUrl = new URL(request.url);
  const rawCategory = (
    request.headers.get('x-upload-folder') ??
    requestUrl.searchParams.get('category') ??
    'site-sections'
  ).trim();
  if (!isValidR2Category(rawCategory)) {
    return jsonResponse(
      {
        error:
          'Invalid upload category. Use materials, updates, or site-sections.',
      },
      400,
    );
  }

  const rawItemId = (
    request.headers.get('x-upload-filename') ??
    requestUrl.searchParams.get('itemId') ??
    'image'
  ).trim();

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > R2_MAX_IMAGE_BYTES
    ) {
      return jsonResponse({ error: 'Image size must not exceed 10 MB.' }, 413);
    }
  }

  let bytes: Uint8Array;
  try {
    const buffer = await request.arrayBuffer();
    bytes = new Uint8Array(buffer);
  } catch {
    return jsonResponse(
      { error: 'Could not read uploaded image bytes.' },
      400,
    );
  }

  if (bytes.byteLength < R2_MIN_IMAGE_BYTES) {
    return jsonResponse({ error: 'Image payload is empty or too small.' }, 400);
  }
  if (bytes.byteLength > R2_MAX_IMAGE_BYTES) {
    return jsonResponse({ error: 'Image size must not exceed 10 MB.' }, 413);
  }

  try {
    const uploaded = await putEdgeObjectToR2({
      env,
      category: rawCategory,
      itemSlug: rawItemId,
      bytes,
    });
    return jsonResponse(uploaded, 200);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Could not upload image to Cloudflare R2.';
    const statusCode =
      message.includes('Unsupported') || message.includes('Image size')
        ? 400
        : 502;
    return jsonResponse({ error: message }, statusCode);
  }
}

async function handleR2ImageRequest(
  request: Request,
  env: CloudflareWorkerEnv,
  pathname: string,
): Promise<Response> {
  const objectKey = decodeURIComponent(
    pathname.slice('/api/r2/images/'.length),
  ).replace(/^\/+/, '');

  if (!isValidR2ObjectKey(objectKey)) {
    return jsonResponse(
      {
        error:
          request.method === 'DELETE' ? 'Invalid image key.' : 'Invalid image path.',
      },
      400,
    );
  }

  if (!getEdgeR2Status(env).configured) {
    return jsonResponse(
      { error: 'Cloudflare R2 storage is not configured.' },
      503,
    );
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    try {
      let obj = await getEdgeObjectFromR2(env, objectKey);
      if (!obj && !objectKey.startsWith('sanduwara/')) {
        obj = await getEdgeObjectFromR2(env, `sanduwara/${objectKey}`);
      }
      if (!obj) {
        return jsonResponse(
          { error: 'Image not found in Cloudflare R2.' },
          404,
        );
      }

      const headers = new Headers({
        'access-control-allow-origin': '*',
        'content-type': obj.contentType,
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      });
      if (obj.etag) {
        headers.set('etag', obj.etag);
      }

      return new Response(request.method === 'HEAD' ? null : obj.body, {
        status: 200,
        headers,
      });
    } catch {
      return jsonResponse(
        { error: 'Failed to retrieve image from Cloudflare R2.' },
        502,
      );
    }
  }

  if (request.method === 'DELETE') {
    const authResult = await verifyEdgeFirebaseAdminToken(
      request.headers.get('authorization'),
    );
    if (!authResult.authorized) {
      return jsonResponse(
        { error: authResult.reason ?? 'Administrator authorization required.' },
        401,
      );
    }

    try {
      let deleted = await deleteEdgeObjectFromR2(env, objectKey);
      if (!objectKey.startsWith('sanduwara/')) {
        const prefixedDeleted = await deleteEdgeObjectFromR2(
          env,
          `sanduwara/${objectKey}`,
        );
        deleted = deleted || prefixedDeleted;
      }
      return jsonResponse({ deleted, key: objectKey }, 200);
    } catch {
      return jsonResponse(
        { deleted: false, error: 'Failed to delete object from Cloudflare R2.' },
        502,
      );
    }
  }

  return jsonResponse({ error: 'Method not allowed.' }, 405);
}

async function handleStorefrontSnapshot(
  env: CloudflareWorkerEnv,
): Promise<Response> {
  try {
    const snapshot = await getCachedPublicStorefrontSnapshot({
      FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
      FIREBASE_DATABASE_ID: env.FIREBASE_DATABASE_ID,
      FIREBASE_API_KEY: env.FIREBASE_API_KEY,
    });
    return new Response(JSON.stringify(snapshot), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control':
          'public, max-age=15, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch {
    return new Response(
      JSON.stringify({
        siteImages: {},
        publishedMaterials: [],
        publishedUpdates: [],
        publishedVideos: [],
        fetchedAt: Date.now(),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}

export default {
  async fetch(
    request: Request,
    env: CloudflareWorkerEnv,
  ): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return corsPreflightResponse();
      }

      if (pathname === '/api/r2/status' && request.method === 'GET') {
        return jsonResponse(getEdgeR2Status(env), 200, 'no-store');
      }

      if (pathname === '/api/r2/upload') {
        if (request.method === 'POST') {
          return handleR2Upload(request, env);
        }
        return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
      }

      if (pathname.startsWith('/api/r2/images/')) {
        return handleR2ImageRequest(request, env, pathname);
      }

      if (pathname === '/api/storefront-snapshot' && request.method === 'GET') {
        return handleStorefrontSnapshot(env);
      }

      if (
        pathname === '/api/storefront-cache/refresh' &&
        request.method === 'POST'
      ) {
        invalidatePublicStorefrontCache();
        return jsonResponse({ refreshed: true, timestamp: Date.now() }, 200);
      }

      return jsonResponse({ error: 'API route not found.' }, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Static assets binding (ASSETS) not configured.', {
      status: 404,
    });
  },
};
