import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Check, Heart, MessageCircle, Plus } from 'lucide-react';
import LazyImage from './LazyImage';
import { usePropVault } from '../context/PropVaultContext';
import {
  calculateGrossYield,
  formatNumberIN,
  formatPricePerSqFt,
  formatPropertyPrice,
} from '../utils/formatters';

export default function PropertyCard({ property, onHover, isHighlighted = false }) {
  const {
    shortlistedIds,
    compareIds,
    toggleShortlist,
    toggleCompare,
    setQuickVisitProperty,
    showToast,
  } = usePropVault();

  const isSaved = shortlistedIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const grossYield =
    property.category === 'commercial' && property.expectedMonthlyRent > 0
      ? calculateGrossYield(property.expectedMonthlyRent, property.priceInr)
      : 0;

  const badgeLabel =
    grossYield > 0
      ? `RERA · ${grossYield.toFixed(1)}% Yield`
      : property.zeroBrokerage
      ? 'RERA · Zero Brokerage'
      : 'RERA Verified';

  const handleWhatsApp = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const text = encodeURIComponent(
      `Hi, I'm interested in ${property.title} (${property.locality}, ${property.city}) on PropVault at ${formatPropertyPrice(property)}.`
    );
    window.open(`https://wa.me/919800000000?text=${text}`, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp for ' + property.locality);
  };

  return (
    <article
      onMouseEnter={() => onHover && onHover(property.id)}
      onMouseLeave={() => onHover && onHover(null)}
      className={`group flex flex-col bg-transparent transition ${
        isHighlighted ? 'opacity-100' : ''
      }`}
    >
      {/* Full-bleed 12px rounded photo with Guest-Favorite style white pill + Rausch heart */}
      <div className="relative aspect-[1/0.92] w-full overflow-hidden rounded-[12px] bg-[#dddddd]">
        <Link to={`/property/${property.slug}`} className="block h-full w-full">
          <LazyImage
            src={property.images[0]}
            alt={property.title}
            wrapperClassName="h-full w-full"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left White Guest-Favorite Style Pill */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#222222] shadow-sm tabular-nums">
          {badgeLabel}
        </span>

        {/* Top-right Transparent Wishlist Heart (Rausch #ff385c when active) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleShortlist(property.id);
          }}
          aria-label={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-105"
        >
          <Heart
            className={`h-5 w-5 drop-shadow ${
              isSaved
                ? 'fill-[#ff385c] text-[#ff385c]'
                : 'fill-black/35 text-white stroke-[2]'
            }`}
          />
        </button>
      </div>

      {/* Metadata directly below image with 12px gutter, flat & borderless */}
      <div className="pt-3 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/property/${property.slug}`} className="min-w-0 flex-1">
            <h3 className="truncate text-[14px] font-medium text-[#222222] group-hover:underline">
              {property.locality}, {property.city} · {property.propertyType}
            </h3>
          </Link>
          <span className="shrink-0 text-[12px] font-normal text-[#222222]">
            {property.postedBy === 'Developer' ? 'Builder' : property.postedBy}
          </span>
        </div>

        <p className="mt-0.5 truncate text-[14px] font-normal text-[#6a6a6a]">
          {property.title}
        </p>

        <p className="mt-0.5 truncate text-[13px] font-normal text-[#6a6a6a] tabular-nums">
          {formatNumberIN(property.areaSqFt)} sq.ft. carpet (Super: {formatNumberIN(property.superAreaSqFt)}) · {property.facing} · {property.floorInfo.split(' of ')[0]}
        </p>

        <div className="mt-1.5 flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-[14px] font-semibold text-[#222222] tabular-nums">
              {formatPropertyPrice(property)}
            </span>
            {property.listingMode === 'buy' && (
              <span className="text-[12px] font-normal text-[#6a6a6a] tabular-nums">
                · {formatPricePerSqFt(property.priceInr, property.areaSqFt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] font-medium transition ${
                isCompared
                  ? 'border-[#222222] bg-[#222222] text-white'
                  : 'border-[#ebebeb] bg-white text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {isCompared ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
              <span>Compare</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              title="WhatsApp"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#222222] hover:bg-[#f7f7f7]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setQuickVisitProperty(property)}
              title="Book Visit"
              className="inline-flex h-7 items-center gap-1 rounded-full bg-[#222222] px-2.5 text-[11px] font-medium text-white transition hover:bg-black"
            >
              <CalendarCheck className="h-3 w-3" />
              <span>Visit</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
