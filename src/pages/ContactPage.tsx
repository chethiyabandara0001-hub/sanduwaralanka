import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { BUSINESS_INFO, CONTACT_INFO, MATERIALS } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';
import { useGsapPage } from '../hooks/useGsapPage';
import { useSeo } from '../hooks/useSeo';
import { OperationsGoogleMap } from '../components/OperationsGoogleMap';
import type { InquiryFormPayload } from '../types';

export const ContactPage: React.FC = () => {
  useSeo({
    title: 'Contact Us | Sanduwara Lanka Coconut Raw Materials',
    description:
      'Request a quotation or inquire about coconut husks and coconut husk chips supply from Sanduwara Lanka.',
    canonicalPath: '/contact',
  });

  const pageRef = useGsapPage<HTMLDivElement>();
  const [searchParams] = useSearchParams();
  const { submitQuotationInquiry, liveCatalogMaterials } = useFirebase();

  const materialOptions =
    liveCatalogMaterials.length > 0 ? liveCatalogMaterials : MATERIALS;

  const initialMaterial = searchParams.get('material') || 'Coconut Husks';

  const [form, setForm] = useState<InquiryFormPayload>({
    fullName: '',
    companyName: '',
    countryRegion: 'Sri Lanka',
    email: '',
    phoneWhatsApp: '',
    productsInterested: [initialMaterial],
    requiredQuantity: '',
    deliveryDestination: '',
    messageSpecifications: '',
  });

  useEffect(() => {
    const preselected = searchParams.get('material');
    if (preselected) {
      setForm((prev) => ({
        ...prev,
        productsInterested: [preselected],
      }));
    }
  }, [searchParams]);

  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    if (name === 'productInterest') {
      setForm((prev) => ({
        ...prev,
        productsInterested: [value],
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phoneWhatsApp.trim()
    ) {
      setErrorMsg('Please fill in your name, email address, and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitQuotationInquiry(form, '/contact');
      setSubmittedRef(result.referenceCode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit inquiry right now. Please reach us directly via WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="bg-white text-[#142419]">
      {/* Hero Header */}
      <section className="bg-[#0F2114] text-white pt-24 pb-12 lg:bg-[#F9FAF6] lg:text-[#142419] lg:pt-14 lg:pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div
            data-gsap="hero-badge"
            className="inline-flex items-center justify-center gap-2.5 text-xs font-semibold text-[#9AE6A0] lg:text-[#225D2B] mb-3"
          >
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
            <span>Contact Us</span>
            <span className="w-6 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
          </div>

          <h1
            data-gsap="hero-title"
            className="font-display text-3xl sm:text-5xl font-semibold text-white lg:text-[#142419] leading-[1.12] tracking-tight"
          >
            Request a{' '}
            <em className="italic text-[#88E290] lg:text-[#225D2B] font-medium">Quotation</em>
          </h1>

          <p
            data-gsap="hero-subtitle"
            className="mt-4 text-xs sm:text-sm text-white/85 lg:text-[#526157] max-w-xl mx-auto leading-relaxed"
          >
            Tell us what you need. We&apos;ll help you understand product
            availability, quantities, and pricing.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="split-row"
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            {/* Left Direct Contact Info */}
            <div data-gsap-col="left" className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-semibold text-[#225D2B] block mb-2">
                  Direct Communication
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#142419] tracking-tight">
                  Get in Touch Directly
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-[#526157] leading-relaxed">
                  We respond promptly to product inquiries, sample discussions,
                  and commercial supply requests.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="p-5 rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#526157] block">
                    Email
                  </span>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="mt-1 text-sm font-bold text-[#142419] hover:text-[#225D2B] transition-colors block"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>

                <div className="p-5 rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 space-y-2.5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#526157] block">
                      Contact Number
                    </span>
                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="mt-1 text-sm font-bold text-[#142419] hover:text-[#225D2B] transition-colors block"
                    >
                      {CONTACT_INFO.phoneDisplay}
                    </a>
                  </div>
                  <div className="pt-2 border-t border-[#142419]/10">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#526157] block">
                      WhatsApp
                    </span>
                    <a
                      href={CONTACT_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 text-sm font-bold text-[#142419] hover:text-[#225D2B] transition-colors block"
                    >
                      {CONTACT_INFO.whatsappDisplay}
                    </a>
                  </div>
                  <div className="pt-1">
                    <a
                      href={CONTACT_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Chat on WhatsApp</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#526157] block">
                    Operations Location &amp; Address
                  </span>
                  <p className="text-sm font-bold text-[#142419] leading-snug">
                    {CONTACT_INFO.location}
                  </p>
                  <p className="text-xs text-[#526157]">
                    {CONTACT_INFO.businessHours}
                  </p>
                  <div className="pt-1">
                    <a
                      href={BUSINESS_INFO.googleMapsDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#225D2B] hover:text-[#142419] transition-colors"
                    >
                      <span>View on Google Maps (7°45&apos;02.4&quot;N 80°00&apos;30.5&quot;E)</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Quotation Form */}
            <div data-gsap-col="right" className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 rounded-3xl bg-white border border-slate-200/80 soft-card-shadow">
                {submittedRef ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center mx-auto font-bold">
                      ✓
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#142419]">
                      Inquiry Received
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526157] max-w-md mx-auto leading-relaxed">
                      Thank you for contacting Sanduwara Lanka. Your reference
                      code is{' '}
                      <span className="font-bold text-[#225D2B]">
                        {submittedRef}
                      </span>
                      . Our team will review your requirements and get back to
                      you shortly.
                    </p>
                    <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSubmittedRef(null)}
                        className="bg-[#F2F5EE] hover:bg-[#E1ECDB] text-[#142419] text-xs font-semibold px-5 py-2.5 rounded-full transition-colors"
                      >
                        Submit Another Inquiry
                      </button>
                      <a
                        href={CONTACT_INFO.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-colors"
                      >
                        Follow Up on WhatsApp
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <h3 className="font-display text-2xl font-semibold text-[#142419]">
                      Send a Quotation Inquiry
                    </h3>

                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="fullName"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          id="fullName"
                          name="fullName"
                          type="text"
                          required
                          value={form.fullName}
                          onChange={handleChange}
                          placeholder="Your name"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="companyName"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Company Name
                        </label>
                        <input
                          id="companyName"
                          name="companyName"
                          type="text"
                          value={form.companyName}
                          onChange={handleChange}
                          placeholder="Your business or organization"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="phoneWhatsApp"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Phone / WhatsApp Number *
                        </label>
                        <input
                          id="phoneWhatsApp"
                          name="phoneWhatsApp"
                          type="tel"
                          required
                          value={form.phoneWhatsApp}
                          onChange={handleChange}
                          placeholder="+94 78 949 5130"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="productInterest"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Material Required *
                        </label>
                        <select
                          id="productInterest"
                          name="productInterest"
                          value={form.productsInterested[0] || 'Coconut Husks'}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] bg-white focus:outline-none focus:border-[#225D2B]"
                        >
                          {materialOptions.map((m) => (
                            <option key={m.slug} value={m.name}>
                              {m.name}
                            </option>
                          ))}
                          <option value="Multiple Coconut Raw Materials">
                            Multiple Coconut Raw Materials
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="requiredQuantity"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Estimated Quantity
                        </label>
                        <input
                          id="requiredQuantity"
                          name="requiredQuantity"
                          type="text"
                          value={form.requiredQuantity}
                          onChange={handleChange}
                          placeholder="e.g., 5 MT, 1 lorry load, 20ft container"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="countryRegion"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Country / Region
                        </label>
                        <input
                          id="countryRegion"
                          name="countryRegion"
                          type="text"
                          value={form.countryRegion}
                          onChange={handleChange}
                          placeholder="Sri Lanka"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="deliveryDestination"
                          className="block text-xs font-semibold text-[#142419] mb-1.5"
                        >
                          Delivery Destination
                        </label>
                        <input
                          id="deliveryDestination"
                          name="deliveryDestination"
                          type="text"
                          value={form.deliveryDestination}
                          onChange={handleChange}
                          placeholder="City, Port, or Yard Collection"
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="messageSpecifications"
                        className="block text-xs font-semibold text-[#142419] mb-1.5"
                      >
                        Inquiry Details &amp; Specifications *
                      </label>
                      <textarea
                        id="messageSpecifications"
                        name="messageSpecifications"
                        rows={4}
                        required
                        value={form.messageSpecifications}
                        onChange={handleChange}
                        placeholder="Share your required specifications, preferred delivery schedule, and destination."
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-[#142419] focus:outline-none focus:border-[#225D2B]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#225D2B] hover:bg-[#194720] disabled:opacity-60 text-white text-xs font-semibold px-6 py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <span>
                        {submitting
                          ? 'Submitting Inquiry...'
                          : 'Request a Quotation'}
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Yard Location Map */}
          <div data-gsap="reveal" className="mt-14">
            <OperationsGoogleMap />
          </div>
        </div>
      </section>
    </div>
  );
};
