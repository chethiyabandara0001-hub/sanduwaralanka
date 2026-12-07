# Sanduwara Lanka — Firestore Security Specification

## 1. Data Invariants

1. **Default-Deny Safety Net**: Every document path not explicitly matched is denied for all reads and writes.
2. **Strict PII Isolation on `/inquiries/{inquiryId}`**: Inquiry documents contain PII (`email`, `phoneWhatsApp`, `fullName`). No unauthenticated visitor or unrelated signed-in user may `get` or `list` another user's inquiry. Only a verified administrator (`isAdmin()`) or the verified creator (`resource.data.uid == request.auth.uid && request.auth.token.email_verified == true`) may read an inquiry. Public collections (`/siteImages`, `/materialAvailability`, `/supplyUpdates`) store zero PII (no personal emails).
3. **Zero Shadow Fields & Strict Boundaries**: Every document write across all collections must match the exact keys declared in `firebase-blueprint.json` with exact `minLength`, `maxLength`, regex `pattern`, enum checks, and bounded arrays (`productsInterested` 1..10, `keyCharacteristics` 1..8, `commonApplications` 1..8).
4. **Path Variable Hardening**: Single-document operations (`get`, `create`, `update`, `delete`) validate path IDs (`isValidId` for `/inquiries` and `/supplyUpdates`, `isValidMaterialSlug` for `/materialAvailability`, `isValidSlotId` supporting lowercase letters, digits, underscores, and hyphens for `/siteImages`).
5. **Temporal Integrity & Immutability**: `createdAt == request.time` and `updatedAt == request.time` on `create` (or `updatedAt == request.time` for upsert collections). On `update`, immutable fields remain unchanged (`incoming().field == existing().field`) and `updatedAt == request.time`.
6. **Action-Based Updates & Terminal State Locking**: All `allow update` blocks begin with the entity validation helper and explicitly restrict mutated keys via `incoming().diff(existing()).affectedKeys().hasOnly(...)`. Inquiries allow only verified admins to update `['status', 'updatedAt']`; supply updates allow only verified admins to update `['title', 'category', 'summary', 'availabilityNote', 'published', 'updatedAt']`.
7. **Admin Registry Protection**: `/admins/{userId}` is read-only for the owner (`request.auth.uid == userId && isVerifiedUser()`) and strictly closed (`allow write: if false`) to prevent self-assigned privilege escalation.
8. **Cloudflare R2 URL-Only Images (Zero Image Blobs in Firestore)**: Raw image data URLs (`data:image/...`) and payloads > `2048` characters are strictly rejected by `isValidImagePayload(img)` across `/materialAvailability`, `/supplyUpdates`, and `/siteImages`. Only static `/assets/...`, R2 proxy paths `/api/r2/images/(sanduwara/)?(materials|updates|sections|site-sections|supply-updates)/...`, and HTTPS R2/CDN URLs are permitted.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)

1. **Shadow Field Injection (Create)**: Valid inquiry or siteImage payload plus extra `"isAdmin": true` or `"updatedByEmail": "leak@example.com"` field -> rejected by `hasOnly`.
2. **Oversized Content / Denial of Wallet**: Inquiry with `messageSpecifications` > 3000 chars or `siteImages.contentText` > 3500 chars -> rejected by `.size()` bounds.
3. **ID Poisoning**: Document ID containing spaces, slashes, uppercase/illegal characters, or > 128 characters -> rejected by `isValidId` / `isValidSlotId` / `isValidMaterialSlug`.
4. **Client Timestamp Forgery**: Document setting `createdAt` or `updatedAt` to a client-chosen past timestamp instead of `request.time` -> rejected by `== request.time`.
5. **Invalid Array Injection**: Inquiry passing `productsInterested: []` or > 10 items, or material passing empty/oversized `keyCharacteristics` -> rejected by array size and element type guards.
6. **Status Shortcutting on Create**: Inquiry attempting to create a record with `status: "quoted"` instead of `"new"` -> rejected by create status gate.
7. **Identity Spoofing on Create**: Signed-in user A setting `uid` to user B's UID -> rejected by `data.uid == request.auth.uid`.
8. **Unverified Email Spoofing**: Account with email matching admin address but `email_verified: false` attempting `list`, `create`, or `update` -> rejected by `request.auth.token.email_verified == true`.
9. **PII Blanket Read / Scraping**: Authenticated non-admin user attempting `get` or unfiltered `list` on `/inquiries` -> rejected by `isAdmin() || (isVerifiedUser() && resource.data.uid == request.auth.uid)`.
10. **Immutable Field Tampering (Update)**: Attempting to modify `email`, `messageSpecifications`, `createdAt`, `slotId`, or `slug` during an update -> rejected by `affectedKeys().hasOnly(...)` and immutability checks.
11. **Value Poisoning & Inline Data-URI Injection**: Attempting to update `status` to `"approved"` or inject `data:image/png;base64,...` into `siteImages.imageUrl` -> rejected by `isValidInquiry` / `isValidSiteSectionImage` running first in `allow update`.
12. **Privilege Escalation on `/admins`**: Signed-in user attempting `setDoc` on `/admins/{ownUid}` to grant themselves admin role -> rejected by `allow write: if false`.
