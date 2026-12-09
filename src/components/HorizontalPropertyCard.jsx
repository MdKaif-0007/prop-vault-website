import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Check,
  Heart,
  MessageCircle,
  Phone,
  Plus,
} from 'lucide-react';
import LazyImage from './LazyImage';
import ReraPill from './ReraPill';
import { usePropVault } from '../context/PropVaultContext';
import {
  calculateGrossYield,
  formatINR,
  formatNumberIN,
  formatPricePerSqFt,
  formatPropertyPrice,
} from '../utils/formatters';

export default function HorizontalPropertyCard({ property, onHover, isHighlighted = false }) {
  const {
    shortlistedIds,
    compareIds,
    toggleShortlist,
    toggleCompare,
    setQuickVisitProperty,
    showToast,
  } = usePropVault();

  const [phoneVisible, setPhoneVisible] = useState(false);

  const isSaved = shortlistedIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const grossYield =
    property.category === 'commercial' && property.expectedMonthlyRent > 0
      ? calculateGrossYield(property.expectedMonthlyRent, property.priceInr)
      : 0;

  const badgeLabel =
    grossYield > 0
      ? `RERA · ${grossYield.toFixed(1)}% Yield`
      : property.verifiedOnSite
      ? 'RERA · Verified'
      : 'RERA';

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
      className={`group flex flex-col overflow-hidden rounded-[12px] border bg-white transition sm:flex-row ${
        isHighlighted
          ? 'border-[#222222]'
          : 'border-[#ebebeb] hover:border-[#c1c1c1]'
      }`}
    >
      {/* Left Image */}
      <div className="relative h-56 w-full shrink-0 overflow-hidden bg-[#dddddd] sm:h-auto sm:w-64 md:w-72">
        <Link to={`/property/${property.slug}`} className="block h-full w-full">
          <LazyImage
            src={property.images[0]}
            alt={property.title}
            wrapperClassName="h-full w-full"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#222222] shadow-sm tabular-nums">
          {badgeLabel}
        </span>

        <button
          type="button"
          onClick={() => toggleShortlist(property.id)}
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

      {/* Right Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link to={`/property/${property.slug}`}>
                <h3 className="truncate text-[16px] font-semibold text-[#222222] group-hover:underline">
                  {property.title}
                </h3>
              </Link>
              <p className="mt-0.5 text-[14px] text-[#6a6a6a]">
                {property.locality}, {property.city} · {property.propertyType}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#f7f7f7] px-2.5 py-1 text-[12px] font-medium text-[#222222]">
              {property.listingMode === 'lease' ? 'For Lease' : 'For Sale'}
            </span>
          </div>

          {/* 3-Column Metrics Row */}
          <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#ebebeb] py-3">
            <div>
              <div className="whitespace-nowrap text-[16px] font-semibold text-[#222222] tabular-nums">
                {formatPropertyPrice(property)}
              </div>
              <div className="text-[12px] text-[#6a6a6a] tabular-nums">
                {property.listingMode === 'buy'
                  ? formatPricePerSqFt(property.priceInr, property.areaSqFt)
                  : `Asset: ${formatINR(property.priceInr)}`}
              </div>
            </div>

            <div className="border-l border-[#ebebeb] pl-3">
              <div className="whitespace-nowrap text-[14px] font-semibold text-[#222222] tabular-nums">
                {formatNumberIN(property.areaSqFt)} sq.ft.
              </div>
              <div className="text-[12px] text-[#6a6a6a] tabular-nums">
                Carpet · Super {formatNumberIN(property.superAreaSqFt)}
              </div>
            </div>

            <div className="border-l border-[#ebebeb] pl-3">
              <div className="truncate text-[14px] font-semibold text-[#222222]">
                {property.status === 'Ready to Move' ? 'Ready to Move' : property.possessionDate}
              </div>
              <div className="truncate text-[12px] text-[#6a6a6a]">
                {property.floorInfo.split(' of ')[0]} · {property.facing}
              </div>
            </div>
          </div>

          {/* RERA & Spec Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ReraPill reraId={property.reraId} compact />
            {property.zeroBrokerage && (
              <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-0.5 text-[11px] font-medium text-[#222222]">
                Zero Brokerage
              </span>
            )}
            <span className="rounded-full border border-[#ebebeb] bg-white px-2.5 py-0.5 text-[11px] text-[#6a6a6a]">
              {property.parkingSlots}
            </span>
          </div>

          <p className="mt-2 line-clamp-1 text-[13px] text-[#6a6a6a]">{property.description}</p>
        </div>

        {/* Bottom Actions: Ghost Outline + Filled Inverse #222222 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ebebeb] pt-3.5">
          <div className="text-[13px] text-[#6a6a6a]">
            Posted by{' '}
            <span className="font-medium text-[#222222]">
              {property.postedBy === 'Developer' ? 'Direct Developer' : property.postedBy}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              className={`inline-flex h-9 items-center gap-1 rounded-[8px] border px-3 text-[13px] font-medium transition ${
                isCompared
                  ? 'border-[#222222] bg-[#222222] text-white'
                  : 'border-[#ebebeb] bg-white text-[#222222] hover:bg-[#f7f7f7]'
              }`}
            >
              {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{isCompared ? 'Added' : 'Compare'}</span>
            </button>

            {phoneVisible ? (
              <a
                href="tel:+919845088210"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#222222] bg-[#f7f7f7] px-3.5 text-[13px] font-semibold text-[#222222] tabular-nums"
              >
                <Phone className="h-3.5 w-3.5" />
                +91 98450 88210
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPhoneVisible(true);
                  showToast('Contact number revealed');
                }}
                className="inline-flex h-9 items-center rounded-[8px] border border-[#222222] bg-white px-4 text-[13px] font-medium text-[#222222] transition hover:bg-[#f7f7f7]"
              >
                View Number
              </button>
            )}

            <button
              type="button"
              onClick={handleWhatsApp}
              title="Chat on WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#ebebeb] bg-white text-[#222222] transition hover:bg-[#f7f7f7]"
            >
              <MessageCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setQuickVisitProperty(property)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#222222] px-4 text-[13px] font-medium text-white transition hover:bg-black"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              <span>Book Visit</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
