import { describe, it, expect } from 'vitest';
import {
  buildInquiryMessageBody,
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  generateInquiryReference,
  validateInquiryPayload,
  type InquiryFormPayload,
} from './inquiry';

const samplePayload: InquiryFormPayload = {
  fullName: 'Kasun Perera',
  companyName: 'Lanka Agro Exports',
  countryRegion: 'Sri Lanka',
  email: 'kasun@example.com',
  phoneWhatsApp: '+94 77 123 4567',
  productsInterested: ['Raw Coconut Husks', 'Coir Fibre (Brown & Bristle Fibre)'],
  requiredQuantity: '20 metric tons / monthly',
  deliveryDestination: 'Colombo Port consolidation warehouse',
  messageSpecifications:
    'Looking for sun-dried brown coir fibre bales with moisture below 18% and clean sorted husks.',
};

describe('Inquiry Utilities', () => {
  it('generates a clean SL-YYMMDD-XXXX reference code', () => {
    const fixedDate = new Date('2026-03-29T10:00:00Z');
    const code = generateInquiryReference(fixedDate);
    expect(code).toMatch(/^SL-260329-\d{4}$/);
  });

  it('validates a complete inquiry payload without error', () => {
    expect(validateInquiryPayload(samplePayload)).toBeNull();
  });

  it('rejects payload with missing materials or invalid email', () => {
    expect(
      validateInquiryPayload({
        ...samplePayload,
        email: 'invalid-email',
      })
    ).toBe('Please enter a valid email address.');

    expect(
      validateInquiryPayload({
        ...samplePayload,
        productsInterested: [],
      })
    ).toBe('Please select at least one coconut or coir material of interest.');
  });

  it('builds structured WhatsApp and mailto inquiry URLs with reference ID', () => {
    const ref = 'SL-260329-4821';
    const body = buildInquiryMessageBody(samplePayload, ref);
    expect(body).toContain('SL-260329-4821');
    expect(body).toContain('Raw Coconut Husks, Coir Fibre (Brown & Bristle Fibre)');

    const waUrl = buildWhatsAppInquiryUrl(samplePayload, ref);
    expect(waUrl.startsWith('https://wa.me/94773285728?text=')).toBe(true);

    const mailUrl = buildMailtoInquiryUrl(samplePayload, ref);
    expect(mailUrl.startsWith('mailto:sanduwaralanka@gmail.com?subject=')).toBe(true);
  });
});
