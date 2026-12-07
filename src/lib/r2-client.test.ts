import { describe, it, expect } from 'vitest';
import {
  buildR2ObjectKey,
  buildSignedR2Request,
  getR2ConfigStatus,
  resolveR2Config,
  sanitizeUploadKeySegment,
} from './r2-client';

describe('Cloudflare R2 Client Utilities', () => {
  it('detects missing or placeholder R2 environment variables cleanly', () => {
    expect(resolveR2Config({})).toBeNull();
    expect(
      resolveR2Config({
        CLOUDFLARE_R2_ACCOUNT_ID: 'YOUR_CLOUDFLARE_ACCOUNT_ID',
        CLOUDFLARE_R2_ACCESS_KEY_ID: 'key',
        CLOUDFLARE_R2_SECRET_ACCESS_KEY: 'secret',
        CLOUDFLARE_R2_BUCKET_NAME: 'bucket',
      })
    ).toBeNull();

    const status = getR2ConfigStatus({
      CLOUDFLARE_R2_ACCOUNT_ID: 'acc123456',
      CLOUDFLARE_R2_ACCESS_KEY_ID: 'ak_live_123',
      CLOUDFLARE_R2_SECRET_ACCESS_KEY: 'sk_live_456',
      CLOUDFLARE_R2_BUCKET_NAME: 'sanduwara-media',
    });
    expect(status.configured).toBe(true);
    expect(status.bucketName).toBe('sanduwara-media');
    expect(status.publicDeliveryMode).toBe('app-proxy');

    const shortVarStatus = getR2ConfigStatus({
      R2_ACCOUNT_ID: 'acc123456',
      R2_ACCESS_KEY_ID: 'ak_live_123',
      R2_SECRET_ACCESS_KEY: 'sk_live_456',
      R2_BUCKET_NAME: 'sanduwara-short',
      R2_PUBLIC_BASE_URL: 'https://cdn.example.com/',
    });
    expect(shortVarStatus.configured).toBe(true);
    expect(shortVarStatus.bucketName).toBe('sanduwara-short');
    expect(shortVarStatus.publicDeliveryMode).toBe('custom-domain');
  });

  it('sanitizes upload folder and filename segments safely', () => {
    expect(sanitizeUploadKeySegment('  Home Hero Slide #1! ')).toBe(
      'home-hero-slide-1'
    );
    const keyInfo = buildR2ObjectKey(
      'site-sections',
      'Kurunegala Husks Photo.webp',
      'image/webp'
    );
    expect(keyInfo.safeFolder).toBe('site-sections');
    expect(
      keyInfo.objectKey.startsWith('sanduwara/site-sections/') &&
        keyInfo.objectKey.endsWith('-kurunegala-husks-photo.webp')
    ).toBe(true);
  });

  it('builds deterministic AWS SigV4 signed requests for Cloudflare R2', () => {
    const signed = buildSignedR2Request({
      method: 'PUT',
      config: {
        accountId: 'cfaccount99',
        accessKeyId: 'r2accesskey',
        secretAccessKey: 'r2secretkey',
        bucketName: 'sanduwara-assets',
        publicBaseUrl: '',
      },
      objectKey: 'sanduwara/site-sections/test-image.webp',
      payloadHash:
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000, immutable',
      now: new Date('2026-03-29T12:00:00.000Z'),
    });

    expect(signed.url).toBe(
      'https://cfaccount99.r2.cloudflarestorage.com/sanduwara-assets/sanduwara/site-sections/test-image.webp'
    );
    expect(signed.headers['x-amz-date']).toBe('20260329T120000Z');
    expect(
      signed.headers['Authorization'].startsWith(
        'AWS4-HMAC-SHA256 Credential=r2accesskey/20260329/auto/s3/aws4_request, SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date, Signature='
      )
    ).toBe(true);
  });
});
