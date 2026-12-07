import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { MatIcon } from '../components/MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';
import { INQUIRY_STATUS_OPTIONS } from '../lib/admin';
import type { AdminInquiryRecord, InquiryStatus } from '../types';
import { useFirebase } from '../hooks/useFirebase';
import { useSeo } from '../hooks/useSeo';

const STATUS_FILTER_TABS: { value: 'all' | InquiryStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Under Review' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
];

export const InquiriesPage: React.FC = () => {
  useSeo({
    title: 'Saved Trade Inquiries | Sanduwara Lanka',
    canonicalPath: '/inquiries',
  });
  const firebase = useFirebase();

  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [updatingId, setUpdatingId] = useState('');

  const statusOptions = INQUIRY_STATUS_OPTIONS;

  useEffect(() => {
    const currentUser = firebase.user;
    if (!currentUser) {
      setInquiries([]);
      return;
    }

    setLoading(true);
    const unsub = firebase.subscribeInquiries(
      (records) => {
        setInquiries(records);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => {
      unsub();
    };
  }, [firebase.user, firebase.isAdmin, firebase.subscribeInquiries]);

  const filteredInquiries = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  const refreshInquiries = async () => {
    if (!firebase.user) return;
    setLoading(true);
    try {
      const items = await firebase.fetchInquiries();
      setInquiries(items);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (
    inquiryId: string,
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const nextStatus = event.target.value as InquiryStatus;
    if (!inquiryId || !nextStatus) return;

    setUpdatingId(inquiryId);
    try {
      await firebase.updateInquiryStatus(inquiryId, nextStatus);
    } finally {
      setUpdatingId('');
    }
  };

  const getStatusLabel = (status: InquiryStatus): string => {
    return statusOptions.find((o) => o.value === status)?.label || status;
  };

  const formatDate = (iso?: string): string => {
    if (!iso) return 'Just now';
    try {
      return new Date(iso).toLocaleDateString('en-LK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const buildFollowUpWhatsAppUrl = (item: AdminInquiryRecord): string => {
    const text = `Hello ${BUSINESS_INFO.companyName}, following up on quotation inquiry [${item.referenceCode}] for ${item.productsInterested.join(', ')}.`;
    return `https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}?text=${encodeURIComponent(
      text
    )}`;
  };

  const buildAdminReplyWhatsAppUrl = (item: AdminInquiryRecord): string => {
    const digits = (item.phoneWhatsApp || '').replace(/[^0-9]/g, '');
    const targetPhone =
      digits.length >= 9 ? digits : BUSINESS_INFO.phones[0].whatsapp;
    const text = `Hello ${item.fullName}, this is ${BUSINESS_INFO.companyName} regarding your quotation inquiry [${item.referenceCode}] for ${item.productsInterested.join(', ')}.`;
    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="bg-white text-[#142419] pb-20">
      <section className="bg-[#0F2114] text-white pt-24 pb-12 lg:bg-[#F9FAF6] lg:text-[#142419] lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#9AE6A0] lg:text-[#225D2B]">
              <span className="w-5 h-[1.5px] bg-[#9AE6A0] lg:bg-[#225D2B]" aria-hidden="true" />
              <span>Trade Quotation History</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white lg:text-[#142419]">
              Saved Quotation Inquiries
            </h1>
            <p className="text-xs sm:text-sm text-white/85 lg:text-[#526157] max-w-2xl">
              Review your submitted coconut husk and husk chip material inquiries or
              follow up directly with our team.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {firebase.isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F2F5EE] text-[#142419] border border-slate-200 text-xs font-semibold transition-colors"
              >
                <span>Open Admin Console</span>
              </Link>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <span>New Quotation Inquiry</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {!firebase.authReady ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-xs sm:text-sm text-[#526157]">
              Checking account session...
            </div>
          ) : !firebase.user ? (
            <div className="rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5 soft-card-shadow">
              <div className="w-12 h-12 rounded-2xl bg-[#E1ECDB] text-[#225D2B] flex items-center justify-center mx-auto">
                <MatIcon className="!w-6 !h-6 !text-[24px]">lock</MatIcon>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#142419]">
                Sign In to View Your Saved Inquiries
              </h2>
              <p className="text-xs sm:text-sm text-[#526157] leading-relaxed">
                Sign in with your Google account to view quotation requests
                linked to your profile and track reference codes.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => firebase.signInWithGoogle()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>Sign In with Google</span>
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-slate-200 text-[#142419] text-xs sm:text-sm font-semibold hover:bg-[#F2F5EE] transition-colors"
                >
                  <span>Submit Inquiry Without Signing In</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Account Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#F2F5EE] border border-[#225D2B]/10 p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#225D2B] text-white flex items-center justify-center font-bold text-sm">
                    {firebase.user.email?.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-sm font-bold text-[#142419]">
                        {firebase.user.displayName || firebase.user.email}
                      </span>
                      {firebase.isAdmin && (
                        <span className="text-[#225D2B] font-semibold">
                          · Admin View
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#526157]">
                      {firebase.user.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-slate-200">
                    {STATUS_FILTER_TABS.map((tab) => (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                          statusFilter === tab.value
                            ? 'bg-[#225D2B] text-white'
                            : 'text-[#526157] hover:text-[#142419]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={refreshInquiries}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#142419] hover:bg-slate-50 transition-colors"
                  >
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => firebase.signOutUser()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#526157] hover:bg-slate-50 transition-colors"
                  >
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center text-xs sm:text-sm text-[#526157]">
                  Loading quotation inquiries...
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-4">
                  <p className="text-base font-bold text-[#142419]">
                    No quotation inquiries found for this filter.
                  </p>
                  <p className="text-xs sm:text-sm text-[#526157]">
                    When you submit a quotation request while signed in, it will
                    appear here with its reference code and status.
                  </p>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#225D2B] text-white text-xs font-semibold"
                  >
                    <span>Request a Quotation</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredInquiries.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-white border border-slate-200/80 p-6 soft-card-shadow space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#526157]">
                          <span className="font-mono font-bold text-[#225D2B]">
                            {item.referenceCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#142419]">
                            {getStatusLabel(item.status)}
                          </span>
                          {item.createdAtIso && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Submitted {formatDate(item.createdAtIso)}</span>
                            </>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {firebase.isAdmin && (
                            <div className="flex items-center gap-1.5">
                              <label
                                htmlFor={`status-${item.id}`}
                                className="text-[11px] font-semibold text-[#526157]"
                              >
                                Update Status:
                              </label>
                              <select
                                id={`status-${item.id}`}
                                value={item.status}
                                disabled={updatingId === item.id}
                                onChange={(e) => handleStatusChange(item.id, e)}
                                className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#142419] focus:outline-none focus:border-[#225D2B]"
                              >
                                {statusOptions.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          <a
                            href={
                              firebase.isAdmin
                                ? buildAdminReplyWhatsAppUrl(item)
                                : buildFollowUpWhatsAppUrl(item)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#225D2B] hover:underline"
                          >
                            <span>
                              {firebase.isAdmin
                                ? 'Reply to Buyer on WhatsApp →'
                                : 'Follow Up on WhatsApp →'}
                            </span>
                          </a>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Materials Requested
                          </span>
                          <p className="font-bold text-[#142419] mt-0.5">
                            {item.productsInterested.join(', ')}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Quantity &amp; Destination
                          </span>
                          <p className="font-medium text-[#142419] mt-0.5">
                            {item.requiredQuantity || 'Custom volume'} ·{' '}
                            {item.deliveryDestination || 'To be coordinated'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Contact Details
                          </span>
                          <p className="font-medium text-[#142419] mt-0.5">
                            {item.fullName} ({item.countryRegion}) ·{' '}
                            {item.phoneWhatsApp}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F9FAF6] p-4 text-xs text-[#526157]">
                        <span className="font-bold text-[#142419] block mb-1">
                          Submitted Specifications:
                        </span>
                        {item.messageSpecifications}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
