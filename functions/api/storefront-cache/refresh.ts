import { invalidatePublicStorefrontCache } from '../../../src/lib/firestore-rest';

export async function onRequestPost(): Promise<Response> {
  invalidatePublicStorefrontCache();
  return new Response(
    JSON.stringify({ refreshed: true, timestamp: Date.now() }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    },
  );
}
