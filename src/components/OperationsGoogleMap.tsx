import React, { useState, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { BUSINESS_INFO } from '../lib/catalog';

const YARD_COORDINATES = {
  lat: BUSINESS_INFO.coordinates.lat,
  lng: BUSINESS_INFO.coordinates.lng,
};

const COORDINATES_DMS_LABEL = `7°45'02.4"N 80°00'30.5"E`;

const MapCanvasWithMarker: React.FC = () => {
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);

  const handleMarkerClick = useCallback(() => {
    setInfoWindowOpen((prev) => !prev);
  }, []);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <iframe
        title="Sanduwara Lanka Location Map - Senanayaka Janapadaya, Kallanchiya, Rasnayakapura, Nikawaratiya"
        src={BUSINESS_INFO.googleMapsEmbedUrl}
        className="w-full h-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={YARD_COORDINATES}
      defaultZoom={16}
      mapTypeId="hybrid"
      gestureHandling="cooperative"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      <AdvancedMarker
        ref={markerRef}
        position={YARD_COORDINATES}
        onClick={handleMarkerClick}
        title={`${BUSINESS_INFO.companyName} · ${BUSINESS_INFO.fullAddress}`}
      >
        <Pin
          background="#225D2B"
          borderColor="#0F2114"
          glyphColor="#FFFFFF"
          scale={1.25}
        />
      </AdvancedMarker>

      {infoWindowOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoWindowOpen(false)}
        >
          <div className="p-1 text-[#142419] space-y-1">
            <p className="text-xs font-bold leading-snug">
              {BUSINESS_INFO.companyName}
            </p>
            <p className="text-[11px] text-[#526157] leading-snug">
              {BUSINESS_INFO.fullAddress}
            </p>
            <p className="text-[10px] font-mono text-[#225D2B] font-semibold">
              {COORDINATES_DMS_LABEL}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

interface OperationsGoogleMapProps {
  className?: string;
  fullBleed?: boolean;
}

export const OperationsGoogleMap: React.FC<OperationsGoogleMapProps> = ({
  className = '',
  fullBleed = false,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  if (fullBleed) {
    return (
      <div className={`w-full overflow-hidden ${className}`}>
        {/* Full-Width Interactive Map Canvas */}
        <div className="relative w-full h-[340px] sm:h-[440px] lg:h-[500px] bg-[#15341B]">
          {apiKey ? (
            <APIProvider apiKey={apiKey} language="en" region="LK">
              <MapCanvasWithMarker />
            </APIProvider>
          ) : (
            <iframe
              title="Sanduwara Lanka Location Map - Senanayaka Janapadaya, Kallanchiya, Rasnayakapura, Nikawaratiya"
              src={BUSINESS_INFO.googleMapsEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}

          {/* Floating Bottom Info Bar Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-10 px-3 sm:px-6 lg:px-8 pr-20 sm:pr-6">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <div className="pointer-events-auto inline-flex flex-wrap items-center gap-2 sm:gap-3 rounded-2xl bg-[#142419]/92 backdrop-blur-md text-white px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-lg border border-white/15">
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#88B87E]">
                  <span>{BUSINESS_INFO.companyName}</span>
                </span>
                <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
                <span className="text-[11px] sm:text-xs text-white/90">
                  {BUSINESS_INFO.fullAddress}
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-mono font-semibold text-white">
                  {COORDINATES_DMS_LABEL}
                </span>
              </div>

              <a
                href={BUSINESS_INFO.googleMapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-4 py-2.5 sm:px-5 sm:py-3 transition-colors shadow-lg border border-white/15"
              >
                <span>Open in Google Maps</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-3xl bg-[#EFF3EA] border border-[#225D2B]/12 overflow-hidden flex flex-col justify-between soft-card-shadow ${className}`}
    >
      {/* Top Location Header */}
      <div className="px-6 pt-6 pb-4 sm:px-8 sm:pt-7 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#225D2B]">
            <span className="w-5 h-[1.5px] bg-[#225D2B]" aria-hidden="true" />
            <span>Yard &amp; Operations Location</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#142419] leading-snug">
            Rasnayakapura, Nikawaratiya
          </h3>
          <p className="text-xs text-[#526157] leading-relaxed">
            {BUSINESS_INFO.fullAddress}
          </p>
        </div>

        <a
          href={BUSINESS_INFO.googleMapsDirectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs font-semibold px-4 py-2.5 transition-colors shadow-xs shrink-0"
        >
          <span>Open in Google Maps</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* Interactive Map Viewport with Explicit Height (CF2) */}
      <div className="relative w-full h-[270px] sm:h-[310px] bg-[#DCE5D5] border-t border-[#225D2B]/10">
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en" region="LK">
            <MapCanvasWithMarker />
          </APIProvider>
        ) : (
          <iframe
            title="Sanduwara Lanka Location Map - Senanayaka Janapadaya, Kallanchiya, Rasnayakapura, Nikawaratiya"
            src={BUSINESS_INFO.googleMapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        {/* Coordinates Badge Overlay */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-[#142419]/90 backdrop-blur-xs text-white px-3.5 py-1.5 text-[11px] font-mono font-semibold shadow-sm border border-white/15">
          {COORDINATES_DMS_LABEL}
        </div>
      </div>
    </div>
  );
};
