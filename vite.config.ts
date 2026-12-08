import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import express from 'express';
import {
  deleteObjectFromR2,
  getObjectFromR2,
  getR2ConfigStatus,
  uploadBufferToR2,
  verifyFirebaseAdminToken,
} from './src/lib/r2-client';
import {
  getCachedPublicStorefrontSnapshot,
  invalidatePublicStorefrontCache,
} from './src/lib/firestore-rest';

function createLocalApiMiddleware() {
  const apiApp = express();

  apiApp.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Upload-Folder, X-Upload-Filename, X-Upload-Content-Type',
    );
    res.setHeader('Alt-Svc', 'clear');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  apiApp.get('/api/r2/status', (_req, res) => {
    const status = getR2ConfigStatus(process.env);
    res.setHeader('Cache-Control', 'no-store');
    res.json(status);
  });

  apiApp.post(
    '/api/r2/upload',
    express.raw({
      type: '*/*',
      limit: '25mb',
    }),
    async (req, res) => {
      try {
        await verifyFirebaseAdminToken(req.headers.authorization, process.env);

        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0) {
          res.status(400).json({ error: 'Empty image payload.' });
          return;
        }

        const requestedType =
          typeof req.headers['x-upload-content-type'] === 'string'
            ? req.headers['x-upload-content-type']
            : req.headers['content-type'] || 'image/webp';
        const contentTypeHeader = requestedType.split(';')[0].trim();
        const folderHeader =
          typeof req.headers['x-upload-folder'] === 'string'
            ? req.headers['x-upload-folder']
            : 'site-sections';
        const fileNameHeader =
          typeof req.headers['x-upload-filename'] === 'string'
            ? req.headers['x-upload-filename']
            : 'image.webp';

        const result = await uploadBufferToR2(
          {
            buffer: body,
            contentType: contentTypeHeader,
            folder: folderHeader,
            originalFilename: fileNameHeader,
          },
          process.env,
        );

        invalidatePublicStorefrontCache();
        res.status(200).json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to upload image to R2.';
        const statusCode =
          message.includes('Missing authentication') ||
          message.includes('Empty authentication') ||
          message.includes('Invalid or expired') ||
          message.includes('Admin privileges required')
            ? 403
            : 500;
        res.status(statusCode).json({ error: message });
      }
    },
  );

  apiApp.get('/api/r2/images/:folder/:filename', async (req, res) => {
    try {
      const folder = (req.params['folder'] || '').replace(/[^a-z0-9-_]/gi, '');
      const filename = (req.params['filename'] || '').replace(/[^a-z0-9._-]/gi, '');
      const key = `sanduwara/${folder}/${filename}`;

      let objectData = await getObjectFromR2(key, process.env);
      if (!objectData) {
        objectData = await getObjectFromR2(`${folder}/${filename}`, process.env);
      }
      if (!objectData) {
        res.status(404).send('Image not found');
        return;
      }

      res.setHeader('Content-Type', objectData.contentType);
      res.setHeader('Cache-Control', objectData.cacheControl);
      res.setHeader('ETag', objectData.etag);
      res.status(200).send(objectData.buffer);
    } catch {
      res.status(500).send('Failed to load image from R2.');
    }
  });

  apiApp.delete('/api/r2/images/:folder/:filename', async (req, res) => {
    try {
      await verifyFirebaseAdminToken(req.headers.authorization, process.env);

      const folder = (req.params['folder'] || '').replace(/[^a-z0-9-_]/gi, '');
      const filename = (req.params['filename'] || '').replace(/[^a-z0-9._-]/gi, '');
      const key = `sanduwara/${folder}/${filename}`;

      await deleteObjectFromR2(key, process.env);
      await deleteObjectFromR2(`${folder}/${filename}`, process.env);
      invalidatePublicStorefrontCache();
      res.status(200).json({ deleted: true, key });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete image from R2.';
      res.status(500).json({ error: message });
    }
  });

  apiApp.get('/api/storefront-snapshot', async (_req, res) => {
    try {
      const snapshot = await getCachedPublicStorefrontSnapshot(process.env);
      res.setHeader(
        'Cache-Control',
        'public, max-age=15, s-maxage=60, stale-while-revalidate=300',
      );
      res.status(200).json(snapshot);
    } catch {
      res.status(200).json({
        siteImages: {},
        publishedMaterials: [],
        publishedUpdates: [],
        publishedVideos: [],
        fetchedAt: Date.now(),
      });
    }
  });

  apiApp.post('/api/storefront-cache/refresh', (_req, res) => {
    invalidatePublicStorefrontCache();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ refreshed: true, timestamp: Date.now() });
  });

  apiApp.get('/api/maps-config', (_req, res) => {
    const apiKey = (
      process.env['VITE_GOOGLE_MAPS_API_KEY'] ||
      process.env['GOOGLE_MAPS_PLATFORM_KEY'] ||
      ''
    ).trim();
    const isValidKey =
      Boolean(apiKey) &&
      apiKey !== 'YOUR_API_KEY' &&
      apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY' &&
      !apiKey.includes('*') &&
      apiKey.startsWith('AIza');

    res.json({
      enabled: isValidKey,
      apiKey: isValidKey ? apiKey : '',
    });
  });

  return apiApp;
}

function localCloudflareApiPlugin(): Plugin {
  const apiApp = createLocalApiMiddleware();
  return {
    name: 'local-cloudflare-api-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          apiApp(req as express.Request, res as express.Response, next);
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api/')) {
          apiApp(req as express.Request, res as express.Response, next);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localCloudflareApiPlugin()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: process.env['DISABLE_HMR'] ? false : undefined,
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
  },
});
