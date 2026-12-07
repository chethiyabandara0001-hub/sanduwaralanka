import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';
import { INQUIRY_STATUS_OPTIONS } from '../lib/admin';
import type { AdminInquiryRecord, InquiryStatus } from '../types';
import { useFirebase } from '../hooks/useFirebase';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STATUS_FILTER_TABS: { value: 'all' | InquiryStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Under Review' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
];

export const InquiriesPage: React.FC = () => {
  useDocumentTitle('Saved Trade Inquiries | Sanduwara Lanka (PVT) LTD');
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

  const handleStatusChange = async (inquiryId: string, event: React.ChangeEvent<HTMLSelectElement>) => {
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

  const getStatusBadgeClass = (status: InquiryStatus): string => {
    return (
      statusOptions.find((o) => o.value === status)?.badgeClass ||
      'bg-[#EFE8DC] text-[#10281E] border-[#10281E]/15'
    );
  };

  const getStatusDotClass = (status: InquiryStatus): string => {
    return statusOptions.find((o) => o.value === status)?.dotClass || 'bg-[#10281E]';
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
    const targetPhone = digits.length >= 9 ? digits : BUSINESS_INFO.phones[0].whatsapp;
    const text = `Hello ${item.fullName}, this is ${BUSINESS_INFO.companyName} regarding your quotation inquiry [${item.referenceCode}] for ${item.productsInterested.join(', ')}.`;
    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <main className="pt-20 sm:pt-24 pb-20">
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#10281E] text-[#F9F6F0] border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#D49A45]/40 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3C37A]">
              <MatIcon className="!w-4 !h-4 !text-[15px]">inventory</MatIcon>
              <span>Trade Quotation History</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-semibold text-white">
              Saved Quotation Inquiries
            </h1>
            <p className="text-sm sm:text-base text-[#EFE8DC]/85 max-w-2xl">
              Review your submitted coconut husk and coir material inquiries or follow up
              directly with our Kurunegala trade desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {firebase.isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition-colors"
              >
                <MatIcon className="!w-4 !h-4 !text-[16px] text-[#D49A45]">
                  admin_panel_settings
                </MatIcon>
                <span>Open Full Admin Console</span>
              </Link>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D49A45] hover:bg-[#DFAA5B] text-[#0D2118] text-xs sm:text-sm font-semibold transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[17px]">add</MatIcon>
              <span>New Quotation Inquiry</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {!firebase.authReady ? (
            <div className="rounded-3xl bg-white border border-[#10281E]/10 p-10 text-center text-sm text-[#485E50]">
              Checking account session...
            </div>
          ) : !firebase.user ? (
            <div className="rounded-3xl bg-white border border-[#10281E]/12 p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5 warm-card-shadow">
              <div className="w-12 h-12 rounded-2xl bg-[#10281E]/8 text-[#10281E] flex items-center justify-center mx-auto">
                <MatIcon className="!w-6 !h-6 !text-[24px] text-[#8C5828]">lock</MatIcon>
              </div>
              <h2 className="text-2xl font-display font-semibold text-[#10281E]">
                Sign In to View Your Saved Inquiries
              </h2>
              <p className="text-sm text-[#485E50] leading-relaxed">
                Sign in with your Google account to view quotation requests linked to your
                profile and track reference codes.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => firebase.signInWithGoogle()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-sm font-semibold transition-colors"
                >
                  <MatIcon className="!w-4 !h-4 !text-[18px]">login</MatIcon>
                  <span>Sign In with Google</span>
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#10281E]/20 text-[#10281E] text-sm font-semibold hover:bg-[#10281E]/5 transition-colors"
                >
                  <span>Submit Inquiry Without Signing In</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Account Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white border border-[#10281E]/10 p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#10281E] text-[#D49A45] flex items-center justify-center font-semibold text-sm">
                    {firebase.user.email?.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#10281E]">
                        {firebase.user.displayName || firebase.user.email}
                      </p>
                      {firebase.isAdmin && (
                        <span className="px-2 py-0.5 rounded bg-[#10281E] text-[#D49A45] text-[10px] font-bold uppercase tracking-wider">
                          Admin View
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#485E50]">{firebase.user.email}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Quick Status Filter */}
                  <div className="flex items-center gap-1 bg-[#F9F6F0] p-1 rounded-xl border border-[#10281E]/10">
                    {STATUS_FILTER_TABS.map((tab) => (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setStatusFilter(tab.value)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          statusFilter === tab.value
                            ? 'bg-[#10281E] text-[#F9F6F0]'
                            : 'text-[#485E50] hover:text-[#10281E]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={refreshInquiries}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#10281E]/15 text-xs font-semibold text-[#10281E] hover:bg-[#10281E]/5 transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[16px]">refresh</MatIcon>
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => firebase.signOutUser()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#10281E]/15 text-xs font-semibold text-[#8C5828] hover:bg-[#8C5828]/8 transition-colors"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[16px]">logout</MatIcon>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="rounded-3xl bg-white border border-[#10281E]/10 p-12 text-center text-sm text-[#485E50]">
                  Loading quotation inquiries...
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="rounded-3xl bg-white border border-[#10281E]/10 p-10 text-center space-y-4">
                  <p className="text-base font-display font-semibold text-[#10281E]">
                    No quotation inquiries found for this filter.
                  </p>
                  <p className="text-xs sm:text-sm text-[#485E50]">
                    When you submit a quotation request while signed in, it will appear
                    here with its reference code and status.
                  </p>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10281E] text-[#F9F6F0] text-xs font-semibold"
                  >
                    <MatIcon className="!w-4 !h-4 !text-[16px]">request_quote</MatIcon>
                    <span>Request a Quotation</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredInquiries.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-white border border-[#10281E]/12 p-6 warm-card-shadow space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#10281E]/8 pb-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 rounded-lg bg-[#EFE8DC] text-[#10281E] font-mono text-xs font-bold">
                            {item.referenceCode}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                              item.status
                            )}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${getStatusDotClass(
                                item.status
                              )}`}
                            />
                            {getStatusLabel(item.status)}
                          </span>
                          {item.createdAtIso && (
                            <span className="text-xs text-[#485E50]">
                              · Submitted {formatDate(item.createdAtIso)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {firebase.isAdmin && (
                            <div className="flex items-center gap-1.5">
                              <label
                                htmlFor={`status-${item.id}`}
                                className="text-[11px] font-semibold text-[#485E50]"
                              >
                                Update Status:
                              </label>
                              <select
                                id={`status-${item.id}`}
                                value={item.status}
                                disabled={updatingId === item.id}
                                onChange={(e) => handleStatusChange(item.id, e)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#F9F6F0] border border-[#10281E]/20 text-xs font-semibold text-[#10281E] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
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
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E8E5A] hover:underline"
                          >
                            <MatIcon className="!w-4 !h-4 !text-[15px]">chat</MatIcon>
                            <span>
                              {firebase.isAdmin
                                ? 'Reply to Buyer on WhatsApp'
                                : 'Follow Up on WhatsApp'}
                            </span>
                          </a>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                        <div>
                          <span className="text-[#485E50] block text-xs">
                            Materials Requested
                          </span>
                          <p className="font-semibold text-[#10281E] mt-0.5">
                            {item.productsInterested.join(', ')}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#485E50] block text-xs">
                            Quantity &amp; Destination
                          </span>
                          <p className="font-medium text-[#1C2A21] mt-0.5">
                            {item.requiredQuantity || 'Custom volume'} ·{' '}
                            {item.deliveryDestination || 'To be coordinated'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#485E50] block text-xs">
                            Contact Details
                          </span>
                          <p className="font-medium text-[#1C2A21] mt-0.5">
                            {item.fullName} ({item.countryRegion}) · {item.phoneWhatsApp}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F9F6F0] p-4 text-xs sm:text-sm text-[#485E50]">
                        <span className="font-semibold text-[#10281E] block mb-1">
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
    </main>
  );
};
