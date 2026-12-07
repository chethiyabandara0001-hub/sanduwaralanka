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

// Ensure SPA fallback _redirects exists at root of dist/
const redirectsPath = join(distDir, '_redirects');
if (!existsSync(redirectsPath)) {
  writeFileSync(redirectsPath, '/* /index.html 200\n', 'utf8');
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

console.log('Cloudflare Pages static output prepared in dist/ (dist/index.html, dist/_redirects, dist/_routes.json).');
