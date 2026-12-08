import { getCachedPublicStorefrontSnapshot } from '../../src/lib/firestore-rest';

interface PagesContext {
  env: Record<string, string | undefined>;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  try {
    const snapshot = await getCachedPublicStorefrontSnapshot(context.env);
    return new Response(JSON.stringify(snapshot), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=15, s-maxage=60, stale-while-revalidate=300',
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
