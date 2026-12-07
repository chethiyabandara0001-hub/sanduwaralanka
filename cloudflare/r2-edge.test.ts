import { describe, it, expect } from 'vitest';
import {
  buildObjectKey,
  detectImageFormatFromBytes,
  getEdgeR2Status,
  isValidR2ObjectKey,
  readEdgeS3Config,
  sanitizeItemSlug,
  signEdgeR2S3Request,
} from './r2-edge';

import worker from './worker';

describe('Cloudflare Edge R2 Utilities (Web Crypto)', () => {
  it('detects missing or placeholder R2 environment variables cleanly', () => {
    expect(readEdgeS3Config({})).toBeNull();
    expect(
      readEdgeS3Config({
        CLOUDFLARE_R2_ACCOUNT_ID: 'YOUR_CLOUDFLARE_ACCOUNT_ID',
        CLOUDFLARE_R2_ACCESS_KEY_ID: 'key',
        CLOUDFLARE_R2_SECRET_ACCESS_KEY: 'secret',
        CLOUDFLARE_R2_BUCKET_NAME: 'bucket',
      }),
    ).toBeNull();

    const status = getEdgeR2Status({
      CLOUDFLARE_R2_ACCOUNT_ID: 'acc123456',
      CLOUDFLARE_R2_ACCESS_KEY_ID: 'ak_live_123',
      CLOUDFLARE_R2_SECRET_ACCESS_KEY: 'sk_live_456',
      CLOUDFLARE_R2_BUCKET_NAME: 'sanduwara-media',
    });
    expect(status.configured).toBe(true);
    expect(status.bucketName).toBe('sanduwara-media');
    expect(status.publicDeliveryMode).toBe('app-proxy');
  });

  it('sanitizes upload folder and filename segments and detects magic bytes safely on Edge', () => {
    expect(sanitizeItemSlug('  Home Hero Slide #1!.webp ')).toBe(
      'home-hero-slide-1',
    );
    const key = buildObjectKey('site-sections', 'Kurunegala Husks Photo.webp', 'webp');
    expect(key.startsWith('site-sections/kurunegala-husks-photo-')).toBe(true);
    expect(isValidR2ObjectKey(key)).toBe(true);

    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 1, 2, 3, 4, 5, 6, 7]);
    expect(detectImageFormatFromBytes(jpegBytes)).toEqual({
      mime: 'image/jpeg',
      ext: 'jpg',
    });
  });

  it('builds deterministic AWS SigV4 signed requests using Web Crypto API', async () => {
    const signed = await signEdgeR2S3Request({
      method: 'PUT',
      config: {
        accountId: 'cfaccount99',
        accessKeyId: 'r2accesskey',
        secretAccessKey: 'r2secretkey',
        bucketName: 'sanduwara-assets',
        publicBaseUrl: '',
      },
      objectKey: 'site-sections/test-image.webp',
      contentType: 'image/webp',
      now: new Date('2026-03-29T12:00:00.000Z'),
    });

    expect(signed.url).toBe(
      'https://cfaccount99.r2.cloudflarestorage.com/sanduwara-assets/site-sections/test-image.webp',
    );
    expect(signed.headers['x-amz-date']).toBe('20260329T120000Z');
    expect(
      signed.headers['Authorization'].startsWith(
        'AWS4-HMAC-SHA256 Credential=r2accesskey/20260329/auto/s3/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=',
      ),
    ).toBe(true);
  });

  it('handles /api/r2/status, CORS preflight, and ASSETS fallback in Worker entrypoint', async () => {
    const mockBucket = {
      get: async () => null,
      put: async () => undefined,
      delete: async () => undefined,
    };
    const mockAssets = {
      fetch: async () => new Response('<html>spa</html>', { status: 200 }),
    };

    const statusRes = await worker.fetch(
      new Request('https://example.com/api/r2/status'),
      { R2_BUCKET: mockBucket, ASSETS: mockAssets },
    );
    expect(statusRes.status).toBe(200);
    const statusJson = (await statusRes.json()) as { configured: boolean; bucketName: string };
    expect(statusJson.configured).toBe(true);
    expect(statusJson.bucketName).toBe('R2_BUCKET');

    const preflightRes = await worker.fetch(
      new Request('https://example.com/api/r2/upload', { method: 'OPTIONS' }),
      { R2_BUCKET: mockBucket, ASSETS: mockAssets },
    );
    expect(preflightRes.status).toBe(204);

    const spaRes = await worker.fetch(
      new Request('https://example.com/admin'),
      { R2_BUCKET: mockBucket, ASSETS: mockAssets },
    );
    expect(spaRes.status).toBe(200);
    expect(await spaRes.text()).toContain('<html>spa</html>');
  });
});
