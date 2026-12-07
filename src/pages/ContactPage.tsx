import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { LocationMapSection } from '../components/LocationMapSection';
import { BUSINESS_INFO } from '../lib/catalog';
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  type InquiryFormPayload,
} from '../lib/inquiry';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface FieldTouched {
  fullName: boolean;
  countryRegion: boolean;
  email: boolean;
  phoneWhatsApp: boolean;
  messageSpecifications: boolean;
}

export const ContactPage: React.FC = () => {
  useDocumentTitle('Contact & Request a Quotation | Sanduwara Lanka (PVT) LTD');
  const pageRef = useGsapPage<HTMLElement>();
  const [searchParams] = useSearchParams();
  const firebase = useFirebase();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [countryRegion, setCountryRegion] = useState('Sri Lanka');
  const [email, setEmail] = useState('');
  const [phoneWhatsApp, setPhoneWhatsApp] = useState('');
  const [requiredQuantity, setRequiredQuantity] = useState('');
  const [deliveryDestination, setDeliveryDestination] = useState('');
  const [messageSpecifications, setMessageSpecifications] = useState('');

  const [touched, setTouched] = useState<FieldTouched>({
    fullName: false,
    countryRegion: false,
    email: false,
    phoneWhatsApp: false,
    messageSpecifications: false,
  });

  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([
    'Raw Coconut Husks',
  ]);
  const [materialError, setMaterialError] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    referenceCode: string;
    payload: InquiryFormPayload;
  } | null>(null);

  const materialOptions = useMemo(() => {
    const names = firebase.liveCatalogMaterials.map((m) => m.name);
    if (!names.includes('Custom / Mixed Material Order')) {
      names.push('Custom / Mixed Material Order');
    }
    return names;
  }, [firebase.liveCatalogMaterials]);

  useEffect(() => {
    const preselectedProduct = searchParams.get('product');
    if (preselectedProduct && materialOptions.includes(preselectedProduct)) {
      setSelectedMaterials([preselectedProduct]);
      setMaterialError(false);
    }
  }, [searchParams, materialOptions]);

  const isSelected = (material: string): boolean => {
    return selectedMaterials.includes(material);
  };

  const toggleMaterial = (material: string) => {
    setSelectedMaterials((current) => {
      if (current.includes(material)) {
        return current.filter((m) => m !== material);
      }
      setMaterialError(false);
      return [...current, material];
    });
  };

  const isEmailValid = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const showFieldError = (field: keyof FieldTouched): boolean => {
    if (!touched[field]) return false;
    switch (field) {
      case 'fullName':
        return fullName.trim().length < 2 || fullName.trim().length > 120;
      case 'countryRegion':
        return countryRegion.trim().length < 2 || countryRegion.trim().length > 100;
      case 'email':
        return !isEmailValid(email) || email.trim().length > 160;
      case 'phoneWhatsApp':
        return phoneWhatsApp.trim().length < 6 || phoneWhatsApp.trim().length > 40;
      case 'messageSpecifications':
        return (
          messageSpecifications.trim().length < 10 ||
          messageSpecifications.trim().length > 3000
        );
    }
  };

  const handleSignInToTrack = async () => {
    const signedUser = await firebase.signInWithGoogle();
    if (signedUser) {
      if (!fullName && signedUser.displayName) {
        setFullName(signedUser.displayName);
      }
      if (!email && signedUser.email) {
        setEmail(signedUser.email);
      }
    }
  };

  const buildCurrentPayload = (): InquiryFormPayload => ({
    fullName,
    companyName,
    countryRegion,
    email,
    phoneWhatsApp,
    productsInterested: selectedMaterials,
    requiredQuantity,
    deliveryDestination,
    messageSpecifications,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    setTouched({
      fullName: true,
      countryRegion: true,
      email: true,
      phoneWhatsApp: true,
      messageSpecifications: true,
    });

    if (selectedMaterials.length === 0) {
      setMaterialError(true);
      return;
    }

    const isFormValid =
      fullName.trim().length >= 2 &&
      fullName.trim().length <= 120 &&
      countryRegion.trim().length >= 2 &&
      countryRegion.trim().length <= 100 &&
      isEmailValid(email) &&
      email.trim().length <= 160 &&
      phoneWhatsApp.trim().length >= 6 &&
      phoneWhatsApp.trim().length <= 40 &&
      messageSpecifications.trim().length >= 10 &&
      messageSpecifications.trim().length <= 3000;

    if (!isFormValid) {
      return;
    }

    const payload = buildCurrentPayload();
    setSubmitting(true);

    try {
      const result = await firebase.submitQuotationInquiry(payload, '/contact');
      setSubmittedRecord({
        referenceCode: result.referenceCode,
        payload,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry right now. Please try again or reach us via WhatsApp.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const startAnotherInquiry = () => {
    setSubmittedRecord(null);
    setMessageSpecifications('');
    setRequiredQuantity('');
    setTouched((prev) => ({ ...prev, messageSpecifications: false }));
  };

  const getWhatsAppConfirmationUrl = (): string => {
    if (!submittedRecord) return '';
    return buildWhatsAppInquiryUrl(
      submittedRecord.payload,
      submittedRecord.referenceCode
    );
  };

  const getMailtoConfirmationUrl = (): string => {
    if (!submittedRecord) return '';
    return buildMailtoInquiryUrl(
      submittedRecord.payload,
      submittedRecord.referenceCode
    );
  };

  return (
    <main ref={pageRef} className="pt-20 sm:pt-24">
      {/* HEADER */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-[#10281E] text-[#F9F6F0] border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <span
              data-gsap="hero-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#D49A45]/40 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]"
            >
              <MatIcon className="!w-4 !h-4 !text-[15px]">support_agent</MatIcon>
              <span>Direct Trade &amp; Quotation Desk</span>
            </span>

            <h1
              data-gsap="hero-title"
              className="text-3xl sm:text-5xl font-display font-semibold text-white leading-tight"
            >
              Contact Sanduwara Lanka &amp; Request a Supply Quotation.
            </h1>

            <p
              data-gsap="hero-subtitle"
              className="text-base sm:text-lg text-[#EFE8DC]/85 leading-relaxed"
            >
              Share your required materials, grading specifications, and volume below, or
              reach our Dambadeniya, Kurunegala team directly by phone, WhatsApp, or
              email.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              to="/inquiries"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold text-[#F9F6F0] transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px] text-[#D49A45]">
                history
              </MatIcon>
              <span>View Saved Inquiries</span>
            </Link>
          </div>
        </div>
      </section>

      {/* MAIN CONTACT GRID: LEFT DIRECT CHANNELS + RIGHT QUOTATION FORM */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: VERIFIED CONTACT CHANNELS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-white border border-[#10281E]/12 p-7 sm:p-8 warm-card-shadow space-y-6">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                  Direct Contact Details
                </span>
                <h2 className="text-2xl font-display font-semibold text-[#10281E]">
                  {BUSINESS_INFO.companyName}
                </h2>
                <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
                  Our sales and yard operations team responds promptly to local and
                  international trade inquiries.
                </p>
              </div>

              <div className="space-y-5 pt-2 border-t border-[#10281E]/10 text-sm">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center shrink-0">
                    <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                      place
                    </MatIcon>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50] block">
                      Office &amp; Sourcing Yard
                    </span>
                    <p className="font-semibold text-[#10281E] mt-0.5">
                      {BUSINESS_INFO.addressLine1}
                    </p>
                    <p className="text-[#1C2A21]">
                      {BUSINESS_INFO.district}, {BUSINESS_INFO.country}
                    </p>
                  </div>
                </div>

                {/* Phone Numbers */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center shrink-0">
                    <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                      call
                    </MatIcon>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50] block">
                      Direct Telephone &amp; WhatsApp
                    </span>
                    {BUSINESS_INFO.phones.map((phone) => (
                      <div key={phone.raw} className="flex items-center gap-2">
                        <a
                          href={`tel:${phone.raw}`}
                          className="font-semibold text-[#10281E] hover:text-[#8C5828] transition-colors"
                        >
                          {phone.display}
                        </a>
                        <span className="text-xs text-[#485E50]">· {phone.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center shrink-0">
                    <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                      mail
                    </MatIcon>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50] block">
                      Email Inquiries
                    </span>
                    <a
                      href={`mailto:${BUSINESS_INFO.email}`}
                      className="font-semibold text-[#10281E] hover:text-[#8C5828] transition-colors break-all mt-0.5 block"
                    >
                      {BUSINESS_INFO.email}
                    </a>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center shrink-0">
                    <MatIcon className="!w-5 !h-5 !text-[20px] text-[#8C5828]">
                      schedule
                    </MatIcon>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50] block">
                      Operating Hours
                    </span>
                    <p className="text-[#1C2A21] text-xs sm:text-sm mt-0.5">
                      {BUSINESS_INFO.businessHours}
                    </p>
                  </div>
                </div>
              </div>

              {/* Instant Action Buttons */}
              <div className="pt-4 border-t border-[#10281E]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1E8E5A] hover:bg-[#197A4D] text-white text-xs font-semibold transition-colors"
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">chat</MatIcon>
                  <span>Chat on WhatsApp</span>
                </a>

                <a
                  href={`tel:${BUSINESS_INFO.phones[0].raw}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs font-semibold transition-colors"
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">call</MatIcon>
                  <span>Call {BUSINESS_INFO.phones[0].display}</span>
                </a>
              </div>
            </div>

            {/* Optional Account Sync Card for buyers who want to track inquiries */}
            <div className="rounded-2xl bg-[#EFE8DC]/75 border border-[#10281E]/10 p-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#10281E]">
                    verified_user
                  </MatIcon>
                  <h3 className="text-sm font-display font-semibold text-[#10281E]">
                    Trade Buyer Inquiry Tracking
                  </h3>
                </div>
                {firebase.user && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1E8E5A]/15 text-[#10281E] text-[11px] font-semibold">
                    Signed In
                  </span>
                )}
              </div>

              {firebase.user ? (
                <p className="text-xs text-[#485E50] leading-relaxed">
                  Signed in as{' '}
                  <strong className="text-[#10281E]">{firebase.user.email}</strong>. Any
                  quotation requests you submit will be linked to your account so you can
                  review them anytime under{' '}
                  <Link to="/inquiries" className="underline font-semibold text-[#10281E]">
                    Saved Inquiries
                  </Link>
                  .
                </p>
              ) : (
                <>
                  <p className="text-xs text-[#485E50] leading-relaxed">
                    You can submit a quotation request immediately without an account, or
                    sign in with Google first to keep a permanent history of your submitted
                    inquiries.
                  </p>
                  <button
                    type="button"
                    onClick={handleSignInToTrack}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#10281E] text-[#10281E] hover:text-white border border-[#10281E]/15 text-xs font-semibold transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[16px]">login</MatIcon>
                    <span>Sign in with Google to Track Inquiries</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: QUOTATION INQUIRY FORM */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-[#10281E]/12 p-7 sm:p-10 warm-card-shadow">
              {submittedRecord ? (
                /* SUBMISSION CONFIRMATION STATE */
                <div className="space-y-6 py-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E8E5A]/15 text-[#10281E] text-xs font-semibold">
                    <MatIcon className="!w-4 !h-4 !text-[17px] text-[#1E8E5A]">
                      check_circle
                    </MatIcon>
                    <span>Quotation Inquiry Recorded</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                      Thank You, {submittedRecord.payload.fullName}.
                    </h2>
                    <p className="text-sm text-[#485E50] leading-relaxed">
                      Your quotation request has been logged with reference ID{' '}
                      <strong className="px-2 py-0.5 rounded bg-[#EFE8DC] text-[#10281E] font-mono">
                        {submittedRecord.referenceCode}
                      </strong>
                      . Our team in Kurunegala will review your specifications and respond
                      shortly.
                    </p>
                  </div>

                  {/* Summary Box */}
                  <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/10 p-5 space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#485E50]">Reference ID:</span>
                      <span className="font-mono font-semibold text-[#10281E]">
                        {submittedRecord.referenceCode}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#485E50]">Materials Requested:</span>
                      <span className="font-semibold text-[#10281E] text-right">
                        {submittedRecord.payload.productsInterested.join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#485E50]">Contact Email / Phone:</span>
                      <span className="font-medium text-[#10281E] text-right">
                        {submittedRecord.payload.email} ·{' '}
                        {submittedRecord.payload.phoneWhatsApp}
                      </span>
                    </div>
                  </div>

                  {/* Optional Immediate Follow-Up Actions */}
                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8C5828]">
                      Want Immediate Priority Response?
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={getWhatsAppConfirmationUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#1E8E5A] hover:bg-[#18774B] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
                      >
                        <MatIcon className="!w-4 !h-4 !text-[18px]">chat</MatIcon>
                        <span>Send Reference via WhatsApp Now</span>
                      </a>

                      <a
                        href={getMailtoConfirmationUrl()}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#10281E]/20 hover:bg-[#10281E]/5 text-[#10281E] text-xs sm:text-sm font-semibold transition-colors"
                      >
                        <MatIcon className="!w-4 !h-4 !text-[18px]">mail</MatIcon>
                        <span>Open Pre-Filled Email</span>
                      </a>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#10281E]/10 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={startAnotherInquiry}
                      className="text-xs font-semibold text-[#10281E] hover:text-[#8C5828] inline-flex items-center gap-1"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[15px]">add</MatIcon>
                      <span>Submit Another Quotation Request</span>
                    </button>

                    <Link
                      to="/inquiries"
                      className="text-xs font-semibold text-[#8C5828] hover:underline"
                    >
                      View Inquiry History →
                    </Link>
                  </div>
                </div>
              ) : (
                /* QUOTATION REQUEST FORM */
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="space-y-1.5 border-b border-[#10281E]/10 pb-5">
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                      Product &amp; Supply Inquiry Form
                    </span>
                    <h2 className="text-2xl font-display font-semibold text-[#10281E]">
                      Request a Trade Quotation
                    </h2>
                    <p className="text-xs sm:text-sm text-[#485E50]">
                      Fields marked with <span className="text-[#8C5828] font-bold">*</span>{' '}
                      are required.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      className="rounded-xl bg-red-50 border border-red-200 p-4 text-xs sm:text-sm text-red-800 flex items-start gap-2.5"
                      role="alert"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[18px] text-red-600 mt-0.5 shrink-0">
                        error_outline
                      </MatIcon>
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Row 1: Full Name & Company Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Full Name <span className="text-[#8C5828]">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                      {showFieldError('fullName') && (
                        <p className="mt-1 text-xs text-red-700">
                          Please enter your full name.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="companyName"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Company / Organization
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Company or business name (optional)"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                    </div>
                  </div>

                  {/* Row 2: Country/Region, Email, Phone/WhatsApp */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="countryRegion"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Country / Region <span className="text-[#8C5828]">*</span>
                      </label>
                      <input
                        id="countryRegion"
                        type="text"
                        value={countryRegion}
                        onChange={(e) => setCountryRegion(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, countryRegion: true }))}
                        placeholder="e.g. Sri Lanka, UAE, Japan"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                      {showFieldError('countryRegion') && (
                        <p className="mt-1 text-xs text-red-700">Required field.</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Email Address <span className="text-[#8C5828]">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                        placeholder="you@company.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                      {showFieldError('email') && (
                        <p className="mt-1 text-xs text-red-700">
                          Enter a valid email address.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="phoneWhatsApp"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Phone / WhatsApp <span className="text-[#8C5828]">*</span>
                      </label>
                      <input
                        id="phoneWhatsApp"
                        type="tel"
                        value={phoneWhatsApp}
                        onChange={(e) => setPhoneWhatsApp(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, phoneWhatsApp: true }))}
                        placeholder="+94 77 ..."
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                      {showFieldError('phoneWhatsApp') && (
                        <p className="mt-1 text-xs text-red-700">
                          Enter a valid contact number.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Materials Interested In (Multi-select pills) */}
                  <div>
                    <span className="block text-xs font-semibold text-[#10281E] mb-2">
                      Material(s) Required <span className="text-[#8C5828]">*</span>
                      <span className="font-normal text-[#485E50] ml-1">
                        (Select one or more)
                      </span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {materialOptions.map((material) => (
                        <button
                          key={material}
                          type="button"
                          onClick={() => toggleMaterial(material)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                            isSelected(material)
                              ? 'bg-[#10281E] text-[#F9F6F0] border-[#10281E] shadow-sm'
                              : 'bg-[#F9F6F0] text-[#1C2A21] border-[#10281E]/15 hover:border-[#10281E]/40'
                          }`}
                        >
                          <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                            {isSelected(material) ? 'check_box' : 'check_box_outline_blank'}
                          </MatIcon>
                          <span>{material}</span>
                        </button>
                      ))}
                    </div>
                    {materialError && (
                      <p className="mt-1.5 text-xs text-red-700">
                        Please select at least one material category.
                      </p>
                    )}
                  </div>

                  {/* Row 4: Estimated Quantity & Delivery Destination */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="requiredQuantity"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Estimated Quantity / Order Frequency
                      </label>
                      <input
                        id="requiredQuantity"
                        type="text"
                        value={requiredQuantity}
                        onChange={(e) => setRequiredQuantity(e.target.value)}
                        placeholder="e.g. 10 tons, 500 bales, monthly load"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="deliveryDestination"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Delivery Destination or Yard Collection
                      </label>
                      <input
                        id="deliveryDestination"
                        type="text"
                        value={deliveryDestination}
                        onChange={(e) => setDeliveryDestination(e.target.value)}
                        placeholder="e.g. Yard pickup, Colombo, Export Port"
                        className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                    </div>
                  </div>

                  {/* Row 5: Detailed Message / Specifications */}
                  <div>
                    <label
                      htmlFor="messageSpecifications"
                      className="block text-xs font-semibold text-[#10281E] mb-1.5"
                    >
                      Grade, Moisture, Packing &amp; Inquiry Details{' '}
                      <span className="text-[#8C5828]">*</span>
                    </label>
                    <textarea
                      id="messageSpecifications"
                      rows={4}
                      value={messageSpecifications}
                      onChange={(e) => setMessageSpecifications(e.target.value)}
                      onBlur={() =>
                        setTouched((t) => ({ ...t, messageSpecifications: true }))
                      }
                      placeholder="Please describe your preferred grading, moisture level, packing format (bales, bags, loose bulk), and timeline..."
                      className="w-full px-4 py-3 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                    />
                    {showFieldError('messageSpecifications') && (
                      <p className="mt-1 text-xs text-red-700">
                        Please provide at least 10 characters of specification or inquiry
                        details.
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-[#10281E] hover:bg-[#193B2D] disabled:opacity-60 text-[#F9F6F0] text-sm font-semibold transition-all shadow-sm"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[18px]">send</MatIcon>
                      <span>
                        {submitting
                          ? 'Recording Quotation Request...'
                          : 'Submit Quotation Inquiry'}
                      </span>
                    </button>

                    <span className="text-xs text-[#485E50]">
                      Direct response via email, phone, or WhatsApp.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION MAP SECTION */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
              Yard Location &amp; Directions
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
              Find Us in Dambadeniya, Kurunegala
            </h2>
          </div>

          <LocationMapSection />
        </div>
      </section>
    </main>
  );
};
