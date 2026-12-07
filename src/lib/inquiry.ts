import { BUSINESS_INFO } from './catalog';
import type { InquiryFormPayload, InquiryRecord } from '../types';

export type { InquiryFormPayload, InquiryRecord };

export function generateInquiryReference(now: Date = new Date()): string {
  const year = now.getUTCFullYear().toString().slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `SL-${year}${month}${day}-${randomSuffix}`;
}

export function validateInquiryPayload(payload: InquiryFormPayload): string | null {
  const fullName = payload.fullName.trim();
  const countryRegion = payload.countryRegion.trim();
  const email = payload.email.trim();
  const phoneWhatsApp = payload.phoneWhatsApp.trim();
  const messageSpecifications = payload.messageSpecifications.trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return 'Please enter your full name (2–120 characters).';
  }
  if (countryRegion.length < 2 || countryRegion.length > 100) {
    return 'Please enter your country or region in Sri Lanka.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 160) {
    return 'Please enter a valid email address.';
  }
  if (phoneWhatsApp.length < 6 || phoneWhatsApp.length > 40) {
    return 'Please enter a reachable phone or WhatsApp number.';
  }
  if (!Array.isArray(payload.productsInterested) || payload.productsInterested.length === 0) {
    return 'Please select at least one coconut or coir material of interest.';
  }
  if (messageSpecifications.length < 10 || messageSpecifications.length > 3000) {
    return 'Please include at least 10 characters describing your grade, packing, or inquiry details.';
  }
  return null;
}

export function buildInquiryMessageBody(
  payload: InquiryFormPayload,
  referenceCode?: string
): string {
  const lines = [
    `Hello ${BUSINESS_INFO.companyName},`,
    '',
    'I would like to request a product / supply quotation:',
    ...(referenceCode ? [`• Reference ID: ${referenceCode}`] : []),
    `• Name: ${payload.fullName.trim()}`,
    `• Company: ${payload.companyName.trim() || 'Not specified'}`,
    `• Country / Region: ${payload.countryRegion.trim()}`,
    `• Email: ${payload.email.trim()}`,
    `• Phone / WhatsApp: ${payload.phoneWhatsApp.trim()}`,
    `• Material(s) Required: ${payload.productsInterested.join(', ')}`,
    `• Estimated Quantity: ${payload.requiredQuantity.trim() || 'To be discussed'}`,
    `• Delivery / Collection Location: ${payload.deliveryDestination.trim() || 'To be discussed'}`,
    '',
    'Specifications / Inquiry Notes:',
    payload.messageSpecifications.trim(),
    '',
    'Thank you.',
  ];
  return lines.join('\n');
}

export function buildWhatsAppInquiryUrl(
  payload: InquiryFormPayload,
  referenceCode?: string
): string {
  const message = buildInquiryMessageBody(payload, referenceCode);
  return `https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoInquiryUrl(
  payload: InquiryFormPayload,
  referenceCode?: string
): string {
  const subject = [
    referenceCode ? `[${referenceCode}]` : '',
    `Supply Inquiry - ${payload.productsInterested.join(', ')}`,
    `(${payload.companyName.trim() || payload.fullName.trim()})`,
  ]
    .filter(Boolean)
    .join(' ');
  const body = buildInquiryMessageBody(payload, referenceCode);
  return `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
