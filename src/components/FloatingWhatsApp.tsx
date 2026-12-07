import React from 'react';
import { MatIcon } from './MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';

export const FloatingWhatsApp: React.FC = () => {
  const defaultWhatsAppUrl = `https://wa.me/${BUSINESS_INFO.phones[0].whatsapp}?text=${encodeURIComponent(
    `Hello ${BUSINESS_INFO.companyName}, I would like to inquire about coconut husk and husk chip material supply.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <a
        href={defaultWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sanduwara Lanka on WhatsApp"
        className="group inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-[#10281E] hover:bg-[#16382A] text-[#F9F6F0] border border-[#D49A45]/35 shadow-lg hover:shadow-xl transition-all duration-200"
      >
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1E8E5A] text-white">
          <MatIcon className="!w-4 !h-4 !text-[18px]">chat</MatIcon>
        </span>
        <span className="flex flex-col text-left leading-tight">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#D49A45] font-semibold">
            Direct Trade Desk
          </span>
          <span className="text-xs font-semibold text-white">WhatsApp Inquiry</span>
        </span>
      </a>
    </div>
  );
};
