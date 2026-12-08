import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const blueprint = JSON.parse(
  readFileSync(resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'),
);
const rulesPath = resolve(process.cwd(), 'firestore.rules');

function readRules(): string {
  try {
    return readFileSync(rulesPath, 'utf8');
  } catch {
    return readFileSync(resolve(process.cwd(), 'DRAFT_firestore.rules'), 'utf8');
  }
}

test('rules enforce default-deny safety net and rules_version 2', () => {
  const rules = readRules();
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #1-#5: strict blueprint keys, bounds, IDs, timestamps, and bounded arrays on inquiries', () => {
  const rules = readRules();
  const props = blueprint.entities.QuotationInquiry.properties;

  // Exact blueprint maxLength synchronization
  assert.ok(rules.includes(`data.fullName.size() <= ${props.fullName.maxLength}`));
  assert.ok(rules.includes(`data.companyName.size() <= ${props.companyName.maxLength}`));
  assert.ok(rules.includes(`data.countryRegion.size() <= ${props.countryRegion.maxLength}`));
  assert.ok(rules.includes(`data.email.size() <= ${props.email.maxLength}`));
  assert.ok(rules.includes(`data.phoneWhatsApp.size() <= ${props.phoneWhatsApp.maxLength}`));
  assert.ok(rules.includes(`data.requiredQuantity.size() <= ${props.requiredQuantity.maxLength}`));
  assert.ok(rules.includes(`data.deliveryDestination.size() <= ${props.deliveryDestination.maxLength}`));
  assert.ok(rules.includes(`data.messageSpecifications.size() <= ${props.messageSpecifications.maxLength}`));

  // Shadow field prevention
  assert.match(rules, /data\.keys\(\)\.hasAll\(/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(/);

  // Path ID hardening
  assert.match(rules, /isValidId\(inquiryId\)/);
  assert.match(rules, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);

  // Temporal integrity
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);

  // Bounded productsInterested list
  assert.match(rules, /items\.size\(\) >= 1/);
  assert.match(rules, /items\.size\(\) <= 10/);
});

test('Dirty Dozen #6-#12: identity integrity, email_verified, PII protection, action-based updates, and admin lock', () => {
  const rules = readRules();

  // #6 Status shortcutting blocked on create
  assert.match(rules, /incoming\(\)\.status == 'new'/);

  // #7 & #8 Email verified + identity spoofing blocked
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /data\.uid == request\.auth\.uid/);

  // #9 Secure list query checks resource.data directly
  assert.match(rules, /resource\.data\.uid == request\.auth\.uid \|\| isAdmin\(\)/);

  // #10 & #11 Validation helper wraps update & affectedKeys allowlist enforced
  assert.match(
    rules,
    /allow update: if isVerifiedUser\(\)\s*&& isValidId\(inquiryId\)\s*&& isValidInquiry\(incoming\(\)\)/,
  );
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['status', 'updatedAt'\]\)/);

  // #12 Admin registry strictly write-locked
  assert.match(rules, /match \/admins\/\{userId\}[\s\S]*allow create, update, delete: if false;/);
});

test('MaterialAvailability collection enforces blueprint bounds, R2 image validation, published-only public reads, and admin-only writes', () => {
  const rules = readRules();
  const availProps = blueprint.entities.MaterialAvailability.properties;

  assert.ok(rules.includes(`data.name.size() <= ${availProps.name.maxLength}`));
  assert.ok(rules.includes(`data.category.size() <= ${availProps.category.maxLength}`));
  assert.ok(rules.includes(`data.shortTagline.size() <= ${availProps.shortTagline.maxLength}`));
  assert.ok(rules.includes(`data.description.size() <= ${availProps.description.maxLength}`));
  assert.ok(rules.includes(`data.supplyFormat.size() <= ${availProps.supplyFormat.maxLength}`));
  assert.ok(rules.includes(`data.moq.size() <= ${availProps.moq.maxLength}`));
  assert.ok(rules.includes(`data.leadTimeNote.size() <= ${availProps.leadTimeNote.maxLength}`));
  assert.ok(rules.includes(`img.size() <= ${availProps.image.maxLength}`));
  assert.ok(rules.includes("!img.matches('^data:.*')"));
  assert.ok(rules.includes('site-sections|supply-updates'));
  assert.match(
    rules,
    /match \/materialAvailability\/\{materialSlug\}[\s\S]*allow list: if resource\.data\.published == true \|\| isAdmin\(\);/,
  );
  assert.match(
    rules,
    /match \/materialAvailability\/\{materialSlug\}[\s\S]*allow create: if isVerifiedUser\(\)\s*&& isValidMaterialSlug\(materialSlug\)\s*&& isValidMaterialAvailability\(incoming\(\), materialSlug\)/,
  );
});

test('SupplyUpdate collection enforces strict schema bounds, image payload checks, published-only public reads, and admin-only writes', () => {
  const rules = readRules();
  const updateProps = blueprint.entities.SupplyUpdate.properties;

  assert.ok(rules.includes(`data.title.size() >= ${updateProps.title.minLength}`));
  assert.ok(rules.includes(`data.title.size() <= ${updateProps.title.maxLength}`));
  assert.ok(rules.includes(`data.category.size() <= ${updateProps.category.maxLength}`));
  assert.ok(rules.includes(`data.summary.size() >= ${updateProps.summary.minLength}`));
  assert.ok(rules.includes(`data.summary.size() <= ${updateProps.summary.maxLength}`));
  assert.ok(rules.includes(`data.availabilityNote.size() <= ${updateProps.availabilityNote.maxLength}`));
  assert.ok(rules.includes(`data.imageAlt.size() <= ${updateProps.imageAlt.maxLength}`));
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*allow list: if resource\.data\.published == true \|\| isAdmin\(\);/,
  );
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*allow create: if isVerifiedUser\(\)\s*&& isValidId\(updateId\)\s*&& isValidSupplyUpdate\(incoming\(\)\)/,
  );
  assert.match(
    rules,
    /match \/supplyUpdates\/\{updateId\}[\s\S]*incoming\(\)\.createdAt == existing\(\)\.createdAt/,
  );
});

test('SiteSectionImage collection supports underscore slot IDs (e.g. home_hero_slide_1), blueprint bounds, R2 image checks, public reads, and admin-only writes', () => {
  const rules = readRules();
  const imgProps = blueprint.entities.SiteSectionImage.properties;

  assert.ok(rules.includes("slotId.matches('^[a-z0-9_\\\\-]+$')"));
  assert.ok(rules.includes(`data.section.size() <= ${imgProps.section.maxLength}`));
  assert.ok(rules.includes(`data.title.size() <= ${imgProps.title.maxLength}`));
  assert.ok(rules.includes(`data.imageAlt.size() <= ${imgProps.imageAlt.maxLength}`));
  assert.ok(rules.includes(`data.contentText.size() <= ${imgProps.contentText.maxLength}`));
  assert.ok(rules.includes('isValidOptionalImagePayload(data.imageUrl)'));
  assert.ok(rules.includes("'Home'"));
  assert.match(
    rules,
    /match \/siteImages\/\{slotId\}[\s\S]*allow create: if isVerifiedUser\(\)\s*&& isValidSlotId\(slotId\)\s*&& isValidSiteSectionImage\(incoming\(\), slotId\)/,
  );
  assert.match(
    rules,
    /match \/siteImages\/\{slotId\}[\s\S]*incoming\(\)\.slotId == existing\(\)\.slotId/,
  );
});

test('SiteVideo collection enforces Google Drive URLs, blueprint bounds, published-only public reads, and admin-only writes', () => {
  const rules = readRules();
  const videoProps = blueprint.entities.SiteVideo.properties;

  assert.ok(rules.includes(`data.title.size() >= ${videoProps.title.minLength}`));
  assert.ok(rules.includes(`data.title.size() <= ${videoProps.title.maxLength}`));
  assert.ok(rules.includes(`data.description.size() <= ${videoProps.description.maxLength}`));
  assert.ok(rules.includes(`data.driveFileId.size() <= ${videoProps.driveFileId.maxLength}`));
  assert.ok(rules.includes('https://drive\\\\.google\\\\.com/file/d/[a-zA-Z0-9_\\\\-]+/preview'));
  assert.match(
    rules,
    /match \/siteVideos\/\{videoId\}[\s\S]*allow list: if resource\.data\.published == true \|\| isAdmin\(\);/,
  );
  assert.match(
    rules,
    /match \/siteVideos\/\{videoId\}[\s\S]*allow create: if isVerifiedUser\(\)\s*&& isValidId\(videoId\)\s*&& isValidSiteVideo\(incoming\(\)\)/,
  );
  assert.match(
    rules,
    /match \/siteVideos\/\{videoId\}[\s\S]*incoming\(\)\.driveFileId == existing\(\)\.driveFileId/,
  );
});
