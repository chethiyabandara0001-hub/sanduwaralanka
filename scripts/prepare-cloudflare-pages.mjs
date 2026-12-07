import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const rootDir = process.cwd();
const distDir = join(rootDir, 'dist');

// Clean up any legacy Angular build subfolders if they exist
for (const legacyDir of ['app', 'browser', 'server', 'cloudflare']) {
  const legacyPath = join(distDir, legacyDir);
  if (existsSync(legacyPath)) {
    rmSync(legacyPath, { recursive: true, force: true });
  }
}

mkdirSync(distDir, { recursive: true });

// Remove any invalid catch-all _redirects file (Cloudflare Workers rejects
// `/* /index.html 200` with error 100324, while Cloudflare Pages automatically
// serves /index.html for SPA routes when no 404.html is present, and Workers
// uses `not_found_handling: "single-page-application"` in wrangler.jsonc).
const redirectsPath = join(distDir, '_redirects');
if (existsSync(redirectsPath)) {
  rmSync(redirectsPath, { force: true });
}

// Configure Cloudflare Pages Functions routing so /api/* hits Pages Functions
// while all static files and SPA routes are served directly by Cloudflare's edge CDN.
const routesConfig = {
  version: 1,
  include: ['/api/*'],
  exclude: [],
};
writeFileSync(
  join(distDir, '_routes.json'),
  `${JSON.stringify(routesConfig, null, 2)}\n`,
  'utf8',
);

const indexHtmlPath = join(distDir, 'index.html');
if (!existsSync(indexHtmlPath)) {
  console.error('Error: dist/index.html was not found after build.');
  process.exit(1);
}

console.log('Cloudflare static output prepared in dist/ (dist/index.html, dist/_routes.json).');
