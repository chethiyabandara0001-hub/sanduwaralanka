import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { MatIcon } from './MatIcon';
import { BUSINESS_INFO } from '../lib/catalog';
import { useFirebase } from '../hooks/useFirebase';

export const SiteFooter: React.FC = () => {
  const firebase = useFirebase();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0D2118] text-[#EFE8DC] border-t border-white/10">
      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Company Identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block focus:outline-none">
              <BrandMark theme="dark" />
            </Link>
            <p className="text-sm text-[#EFE8DC]/80 leading-relaxed max-w-sm">
              Supplier of coconut husk, extracted coir fibre, coco pith, coconut husk
              chips, and plantation-sourced agricultural raw materials from Dambadeniya,
              Kurunegala, Sri Lanka.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-[#D49A45]">
              <MatIcon className="!w-4 !h-4 !text-[15px]">verified</MatIcon>
              <span>Sourced from Sri Lanka’s Coconut Triangle</span>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D49A45]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  Products &amp; Materials
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/process"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  Sourcing &amp; Process
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  Request Quotation
                </Link>
              </li>
              <li>
                <Link
                  to="/inquiries"
                  className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                >
                  Track Saved Inquiries
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-[#D49A45]/90 hover:text-[#D49A45] transition-colors font-medium"
                >
                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                    admin_panel_settings
                  </MatIcon>
                  <span>Admin Console</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core Materials */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D49A45]">
              Supply Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {firebase.liveCatalogMaterials.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/products#${item.slug}`}
                    className="text-[#EFE8DC]/80 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Direct Contact Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D49A45]">
              Office &amp; Yard Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#EFE8DC]/85">
              <li className="flex items-start gap-2.5">
                <MatIcon className="!w-4 !h-4 !text-[17px] text-[#D49A45] mt-0.5 shrink-0">
                  place
                </MatIcon>
                <div>
                  <p className="font-medium text-white">{BUSINESS_INFO.companyName}</p>
                  <p>{BUSINESS_INFO.addressLine1},</p>
                  <p>
                    {BUSINESS_INFO.district}, {BUSINESS_INFO.country}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MatIcon className="!w-4 !h-4 !text-[17px] text-[#D49A45] mt-0.5 shrink-0">
                  call
                </MatIcon>
                <div className="space-y-1">
                  {BUSINESS_INFO.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={`tel:${phone.raw}`}
                      className="block hover:text-white transition-colors"
                    >
                      {phone.display}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <MatIcon className="!w-4 !h-4 !text-[17px] text-[#D49A45] shrink-0">
                  mail
                </MatIcon>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#091811]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EFE8DC]/65">
          <p>
            © {currentYear} {BUSINESS_INFO.companyName}. All rights reserved. Kurunegala,
            Sri Lanka.
          </p>
          <div className="flex items-center gap-5">
            <Link
              to="/privacy-policy"
              className="hover:text-[#EFE8DC] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-of-service"
              className="hover:text-[#EFE8DC] transition-colors"
            >
              Terms of Service
            </Link>
            <Link to="/contact" className="hover:text-[#EFE8DC] transition-colors">
              Trade Inquiries
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
