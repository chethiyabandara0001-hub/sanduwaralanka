import React from 'react';
import { BUSINESS_INFO } from '../lib/catalog';

export const FloatingWhatsApp: React.FC = () => {
  const defaultWhatsAppUrl = `https://wa.me/${BUSINESS_INFO.primaryWhatsApp}?text=${encodeURIComponent(
    `Hello ${BUSINESS_INFO.companyName}, I would like to inquire about coconut husk and husk chip material supply.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <a
        href={defaultWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sanduwara Lanka on WhatsApp"
        title="Chat on WhatsApp"
        className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-white shadow-lg shadow-black/25 hover:shadow-xl flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ring-2 ring-white/25"
      >
        <svg
          className="w-7 h-7 fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12.031 2C6.508 2 2.023 6.484 2.023 12.007c0 1.766.461 3.49 1.337 5.012L2 22l5.107-1.34c1.472.803 3.128 1.226 4.819 1.226h.005c5.522 0 10.007-4.485 10.007-10.007 0-2.674-1.041-5.188-2.931-7.079C17.116 2.91 14.704 2 12.031 2zm5.887 14.326c-.246.693-1.43 1.326-1.988 1.41-.509.076-1.153.108-1.86-.116-.429-.136-.979-.318-1.685-.623-2.965-1.28-4.901-4.265-5.049-4.463-.148-.197-1.205-1.603-1.205-3.058 0-1.455.763-2.171 1.034-2.467.271-.296.591-.37.788-.37.197 0 .394.002.567.01.182.009.426-.069.666.508.246.592.838 2.047.912 2.195.074.148.123.321.025.518-.099.198-.148.321-.296.494-.148.173-.311.386-.444.518-.148.148-.302.309-.13.605.173.296.766 1.264 1.645 2.047 1.13 1.007 2.083 1.319 2.379 1.467.296.148.469.123.642-.074.173-.198.739-.863.936-1.159.197-.296.394-.247.665-.148.271.099 1.725.814 2.021.962.296.148.493.222.567.345.074.124.074.716-.172 1.409z" />
        </svg>
      </a>
    </div>
  );
};
