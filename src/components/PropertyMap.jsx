import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, MapPin, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  calculateGrossYield,
  formatNumberIN,
  formatPropertyPrice,
} from '../utils/formatters';

function FitBounds({ properties }) {
  const map = useMap();

  useEffect(() => {
    if (!properties || properties.length === 0) return;
    if (properties.length === 1) {
      const { lat, lng } = properties[0].coordinates;
      map.setView([lat, lng], 13, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(
      properties.map((p) => [p.coordinates.lat, p.coordinates.lng])
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13, animate: true });
  }, [properties, map]);

  return null;
}

function createPriceIcon(property, isHighlighted) {
  const label = formatPropertyPrice(property);
  const isCommercial = property.category === 'commercial';
  return L.divIcon({
    className: 'propvault-price-marker',
    html: `<div class="propvault-price-pill ${isCommercial ? 'commercial' : ''} ${
      isHighlighted ? 'active' : ''
    }">${label}</div>`,
    iconSize: [90, 28],
    iconAnchor: [45, 14],
  });
}

export default function PropertyMap({
  properties,
  highlightedId = null,
  onSelectProperty,
  heightClass = 'h-[560px]',
}) {
  const defaultCenter = useMemo(() => {
    if (properties.length > 0) {
      return [properties[0].coordinates.lat, properties[0].coordinates.lng];
    }
    return [19.076, 72.8777];
  }, [properties]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[12px] border border-[#ebebeb] bg-[#dddddd] ${heightClass}`}
    >
      <MapContainer
        center={defaultCenter}
        zoom={5}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds properties={properties} />

        {properties.map((prop) => {
          const grossYield =
            prop.category === 'commercial' && prop.expectedMonthlyRent > 0
              ? calculateGrossYield(prop.expectedMonthlyRent, prop.priceInr)
              : 0;

          return (
            <Marker
              key={prop.id}
              position={[prop.coordinates.lat, prop.coordinates.lng]}
              icon={createPriceIcon(prop, highlightedId === prop.id)}
              eventHandlers={{
                click: () => onSelectProperty && onSelectProperty(prop.id),
              }}
            >
              <Popup>
                <div className="w-[248px] overflow-hidden bg-white font-sans">
                  <div className="relative h-28 w-full bg-slate-200">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#222222] shadow-sm">
                      <ShieldCheck className="h-3 w-3 text-[#ff385c]" />
                      RERA
                    </span>
                    {grossYield > 0 && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-[#222222] px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                        <TrendingUp className="h-3 w-3 text-[#ff385c]" />
                        {grossYield.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="text-[14px] font-semibold text-[#222222] tabular-nums">
                      {formatPropertyPrice(prop)}
                    </div>
                    <h4 className="mt-0.5 line-clamp-1 text-[13px] font-medium text-[#222222]">
                      {prop.title}
                    </h4>
                    <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#6a6a6a]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {prop.locality}, {prop.city}
                    </p>
                    <p className="mt-1 text-[12px] text-[#6a6a6a] tabular-nums">
                      {formatNumberIN(prop.areaSqFt)} sq.ft. · {prop.status}
                    </p>
                    <Link
                      to={`/property/${prop.slug}`}
                      className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-[8px] bg-[#222222] py-1.5 text-[12px] font-medium text-white hover:bg-black"
                    >
                      View &amp; ROI Tool
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex items-center gap-3 rounded-full border border-[#ebebeb] bg-white px-3 py-1.5 text-[11px] font-medium text-[#222222] shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#222222]" />
          Commercial
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#222222] bg-white" />
          Residential
        </span>
      </div>
    </div>
  );
}
