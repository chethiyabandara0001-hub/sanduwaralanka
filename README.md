# Sanduwara Lanka (PVT) LTD — Official B2B Website & Operations Console

Supplier of coconut husk, extracted coir fibre, coco pith, coconut husk chips, and plantation-sourced agricultural raw materials from Dambadeniya, Kurunegala, Sri Lanka.

## Tech Stack & Architecture

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Routing**: React Router v7 (`BrowserRouter` with Cloudflare Pages SPA fallback)
- **Styling & Motion**: Tailwind CSS v4 + GSAP (`ScrollTrigger`)
- **Backend & Persistence**:
  - Firebase Authentication (Google Sign-In) & Cloud Firestore (`inquiries`, `materialAvailability`, `supplyUpdates`, `siteImages`, `admins`)
  - Cloudflare Pages Functions (`functions/api/...`) for Edge Firestore REST snapshot caching (`/api/storefront-snapshot`) and Cloudflare R2 S3-compatible image storage (`/api/r2/...`)

### Directory Structure

```text
src/
  components/   # Reusable UI components (SiteHeader, SiteFooter, BrandMark, LocationMapSection, etc.)
  pages/        # Route views (HomePage, ProductsPage, AboutPage, ProcessPage, ContactPage, InquiriesPage, LegalPage, AdminPage)
  layouts/      # MainLayout shell
  hooks/        # Custom React hooks (useFirebase, useGsapPage, useDocumentTitle)
  contexts/     # FirebaseContext reactive state & actions provider
  services/     # Firebase SDK service & GSAP ScrollTrigger motion service
  lib/          # Catalog data, inquiry & admin validators, Firestore REST & R2 helpers
  types/        # Centralized TypeScript interfaces
  assets/       # Source image assets
  styles/       # Tailwind CSS v4 theme & global styles
functions/
  api/          # Cloudflare Pages Functions for /api/r2/* and /api/storefront-snapshot
cloudflare/
  r2-edge.ts    # Web Crypto SigV4 client for Cloudflare Workers / Pages Functions
```

## Local Development (npm or Bun)

1. Install dependencies:
   ```bash
   npm install
   # or: bun install
   ```

2. Copy `.env.example` to `.env` if configuring Cloudflare R2 credentials locally:
   ```bash
   cp .env.example .env
   ```

3. Start the development server on `http://localhost:3000`:
   ```bash
   npm run dev
   ```

4. Run TypeScript checks & unit tests:
   ```bash
   npm run lint
   npm test
   ```

## Cloudflare Pages Deployment (Direct GitHub Integration)

This repository is pre-configured for direct GitHub → Cloudflare Pages deployment:

- **Framework preset**: Vite / React (or None)
- **Production build command**: `npm run build`
- **Build output directory**: `dist`
- **Root directory**: `/`

### What `npm run build` generates in `dist/`

1. `dist/index.html` and static assets in `dist/assets/`
2. `dist/_redirects` (`/* /index.html 200`) for React Router SPA route fallback
3. `dist/_routes.json` routing `/api/*` requests to Cloudflare Pages Functions (`functions/api/...`) while serving all static pages and assets directly from Cloudflare's Edge CDN.

### Optional Cloudflare Pages Environment Variables

To enable direct photo uploads to Cloudflare R2 from the `/admin` console in production, configure the following environment variables in your Cloudflare Pages project settings (**Settings → Environment variables**):

- `CLOUDFLARE_R2_ACCOUNT_ID`
- `CLOUDFLARE_R2_ACCESS_KEY_ID`
- `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
- `CLOUDFLARE_R2_BUCKET_NAME`
- `CLOUDFLARE_R2_PUBLIC_BASE_URL` (optional custom R2 domain; falls back to `/api/r2/images/...` edge proxy)
