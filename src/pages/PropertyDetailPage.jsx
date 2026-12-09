import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Calculator,
  Calendar,
  CalendarCheck,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Expand,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import LazyImage from '../components/LazyImage';
import ReraPill from '../components/ReraPill';
import PropertyMap from '../components/PropertyMap';
import PropertyCard from '../components/PropertyCard';
import LocalityTrendChart from '../components/LocalityTrendChart';
import { usePropVault } from '../context/PropVaultContext';
import { LOCALITY_INSIGHTS, VISIT_TIME_SLOTS } from '../data/seedData';
import {
  calculateEMI,
  calculateGrossYield,
  calculateNetYield,
  formatExactINR,
  formatINR,
  formatNumberIN,
  formatPricePerSqFt,
  formatPropertyPrice,
  getRatePerSqFt,
} from '../utils/formatters';

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const {
    properties,
    shortlistedIds,
    compareIds,
    toggleShortlist,
    toggleCompare,
    addSiteVisit,
    setQuickVisitProperty,
    showToast,
  } = usePropVault();

  const property = useMemo(
    () => properties.find((p) => p.slug === slug),
    [properties, slug]
  );

  const [mediaTab, setMediaTab] = useState('photos');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [phoneRevealed, setPhoneRevealed] = useState(false);

  const [downPaymentPct, setDownPaymentPct] = useState(25);
  const [interestRate, setInterestRate] = useState(8.6);
  const [tenureYears, setTenureYears] = useState(15);
  const [monthlyRentInput, setMonthlyRentInput] = useState(0);

  const [visitMode, setVisitMode] = useState('in_person');
  const [preferredDate, setPreferredDate] = useState('2026-12-06');
  const [preferredSlot, setPreferredSlot] = useState(VISIT_TIME_SLOTS[1]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [createdLead, setCreatedLead] = useState(null);

  useEffect(() => {
    if (property) {
      const defaultRent =
        property.expectedMonthlyRent > 0
          ? property.expectedMonthlyRent
          : Math.round((property.priceInr * 0.035) / 12);
      setMonthlyRentInput(defaultRent);
      setCreatedLead(null);
      setMediaTab('photos');
      setPhoneRevealed(false);
    }
  }, [property]);

  useEffect(() => {
    if (lightboxIdx === null || !property) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((idx) => (idx + 1) % property.images.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((idx) => (idx - 1 + property.images.length) % property.images.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, property]);

  const localityInsight = useMemo(() => {
    if (!property) return null;
    return (
      LOCALITY_INSIGHTS.find(
        (l) =>
          l.locality.toLowerCase() === property.locality.toLowerCase() ||
          l.city.toLowerCase() === property.city.toLowerCase()
      ) || LOCALITY_INSIGHTS[0]
    );
  }, [property]);

  const similarProperties = useMemo(() => {
    if (!property) return [];
    return properties
      .filter(
        (p) =>
          p.id !== property.id &&
          (p.category === property.category || p.city === property.city)
      )
      .slice(0, 4);
  }, [properties, property]);

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-[28px] font-bold text-[#222222]">Property not found</h1>
        <p className="mt-2 text-[14px] text-[#6a6a6a]">
          The listing you requested may have been sold or removed.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-flex items-center gap-2 rounded-[8px] bg-[#222222] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all properties
        </Link>
      </div>
    );
  }

  const isSaved = shortlistedIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);

  const downPaymentAmount = Math.round((property.priceInr * downPaymentPct) / 100);
  const loanPrincipal = Math.max(0, property.priceInr - downPaymentAmount);
  const monthlyEmi = Math.round(calculateEMI(loanPrincipal, interestRate, tenureYears));
  const grossYield = calculateGrossYield(monthlyRentInput, property.priceInr);
  const netYield = calculateNetYield(
    monthlyRentInput,
    property.maintenanceMonthly,
    property.priceInr
  );
  const netAnnualIncome = Math.max(
    1,
    (monthlyRentInput - (property.maintenanceMonthly || 0)) * 12
  );
  const breakEvenYears =
    monthlyRentInput > property.maintenanceMonthly
      ? (property.priceInr / netAnnualIncome).toFixed(1)
      : 'N/A';

  const propRateSqFt = getRatePerSqFt(property.priceInr, property.areaSqFt);
  const rateDeltaPct = (
    ((propRateSqFt - property.localityAvgPriceSqFt) / property.localityAvgPriceSqFt) *
    100
  ).toFixed(1);
  const carpetEfficiencyPct = Math.round((property.areaSqFt / property.superAreaSqFt) * 100);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Shareable property link copied');
  };

  const handleRevealPhone = () => {
    setPhoneRevealed(true);
    showToast(`Direct ${property.postedBy} contact revealed`);
  };

  const handleBookVisit = (e) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) return;
    const lead = addSiteVisit({
      property,
      buyerName,
      buyerPhone,
      visitMode,
      preferredDate,
      preferredSlot,
    });
    setCreatedLead(lead);
    showToast('Site visit booked! Sent to Broker Lead Inbox');
  };

  return (
    <div className="bg-[#f7f7f7] pb-28 lg:pb-16">
      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8 lg:px-10">
        {/* Breadcrumb */}
        <nav className="mb-4 flex flex-wrap items-center gap-2 text-[12px] text-[#6a6a6a]">
          <Link to="/" className="hover:text-[#222222] hover:underline">
            Home
          </Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-[#222222] hover:underline">
            Properties
          </Link>
          <span>/</span>
          <Link
            to={`/properties?city=${encodeURIComponent(property.city)}`}
            className="hover:text-[#222222] hover:underline"
          >
            {property.city}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-[#222222]">{property.locality}</span>
        </nav>

        {/* Gallery & Header Card */}
        <div
          id="overview"
          className="rounded-[12px] border border-[#ebebeb] bg-white p-5 sm:p-7"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#222222] px-3 py-1 text-[11px] font-semibold text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#ff385c]" />
                  RERA Registered
                </span>
                {property.verifiedOnSite && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1 text-[11px] font-medium text-[#222222]">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified On-Site
                  </span>
                )}
                {property.zeroBrokerage && (
                  <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1 text-[11px] font-medium text-[#222222]">
                    Zero Brokerage
                  </span>
                )}
                <span className="rounded-full border border-[#ebebeb] bg-white px-3 py-1 text-[11px] font-medium text-[#6a6a6a]">
                  {property.postedBy === 'Developer' ? 'Direct Builder' : property.postedBy}
                </span>
              </div>

              <h1 className="mt-3 text-[24px] font-bold leading-[1.25] tracking-[-0.02em] text-[#222222] sm:text-[28px]">
                {property.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[14px] text-[#6a6a6a]">
                <span className="inline-flex items-center gap-1 font-medium text-[#222222]">
                  <MapPin className="h-4 w-4 text-[#ff385c]" />
                  {property.locality}, {property.city}
                </span>
                <span>·</span>
                <ReraPill reraId={property.reraId} />
              </div>
            </div>

            <div className="flex flex-col items-start lg:items-end">
              <div className="flex items-baseline gap-2.5">
                <span className="text-[28px] font-bold tracking-tight text-[#222222] tabular-nums">
                  {formatPropertyPrice(property)}
                </span>
                {property.listingMode === 'buy' && (
                  <span className="text-[14px] text-[#6a6a6a] tabular-nums">
                    ({formatPricePerSqFt(property.priceInr, property.areaSqFt)})
                  </span>
                )}
              </div>
              {grossYield > 0 && (
                <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-0.5 text-[12px] font-semibold text-[#222222] tabular-nums">
                  <TrendingUp className="h-3.5 w-3.5 text-[#ff385c]" />
                  {grossYield.toFixed(2)}% Est. Gross Yield · EMI {formatINR(monthlyEmi)}/mo
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleShortlist(property.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#ebebeb] bg-white px-3.5 text-[13px] font-medium text-[#222222] transition hover:bg-[#f7f7f7]"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isSaved ? 'fill-[#ff385c] text-[#ff385c]' : 'text-[#222222]'
                    }`}
                  />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(property.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition ${
                    isCompared
                      ? 'border-[#222222] bg-[#222222] text-white'
                      : 'border-[#ebebeb] bg-white text-[#222222] hover:bg-[#f7f7f7]'
                  }`}
                >
                  {isCompared ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {isCompared ? 'In Compare' : 'Compare'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#ebebeb] bg-white px-3.5 text-[13px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>
            </div>
          </div>

          {/* Media Tabs: Photos vs Floor Plan */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex rounded-full bg-[#f7f7f7] p-1">
                <button
                  type="button"
                  onClick={() => setMediaTab('photos')}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition ${
                    mediaTab === 'photos'
                      ? 'bg-[#222222] text-white'
                      : 'text-[#6a6a6a] hover:text-[#222222]'
                  }`}
                >
                  Photos ({property.images.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab('floorplan')}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition ${
                    mediaTab === 'floorplan'
                      ? 'bg-[#222222] text-white'
                      : 'text-[#6a6a6a] hover:text-[#222222]'
                  }`}
                >
                  Floor Plan &amp; Area Map
                </button>
              </div>

              {mediaTab === 'photos' && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#222222] underline"
                >
                  <Expand className="h-3.5 w-3.5" />
                  Show all photos
                </button>
              )}
            </div>

            {mediaTab === 'photos' ? (
              <div className="grid grid-cols-1 gap-2 overflow-hidden rounded-[12px] md:grid-cols-12">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className="group relative h-72 overflow-hidden md:col-span-7 md:h-[400px]"
                >
                  <LazyImage
                    src={property.images[0]}
                    alt={`${property.title} main view`}
                    wrapperClassName="h-full w-full"
                    className="transition duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="grid grid-cols-3 gap-2 md:col-span-5 md:grid-cols-1 md:grid-rows-2">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(1)}
                    className="group relative h-24 overflow-hidden md:h-full"
                  >
                    <LazyImage
                      src={property.images[1] || property.images[0]}
                      alt="Interior view"
                      wrapperClassName="h-full w-full"
                      className="transition duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="col-span-2 grid grid-cols-2 gap-2 md:col-span-1">
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(2)}
                      className="group relative h-24 overflow-hidden md:h-full"
                    >
                      <LazyImage
                        src={property.images[2] || property.images[0]}
                        alt="Detail view"
                        wrapperClassName="h-full w-full"
                        className="transition duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(3)}
                      className="group relative h-24 overflow-hidden md:h-full"
                    >
                      <LazyImage
                        src={property.images[3] || property.images[0]}
                        alt="Gallery view"
                        wrapperClassName="h-full w-full"
                        className="transition duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#222222] shadow-sm">
                        +{property.images.length} photos
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4 md:grid-cols-12">
                <div className="overflow-hidden rounded-[12px] border border-[#ebebeb] bg-white md:col-span-7">
                  <LazyImage
                    src={property.floorPlanUrl}
                    alt="Architectural Floor Plan"
                    wrapperClassName="h-72 w-full sm:h-80"
                  />
                </div>
                <div className="flex flex-col justify-between space-y-4 md:col-span-5">
                  <div>
                    <span className="inline-block rounded-full border border-[#ebebeb] bg-white px-3 py-1 text-[11px] font-semibold text-[#222222]">
                      Measured RERA Floor Plan
                    </span>
                    <h3 className="mt-2 text-[20px] font-semibold text-[#222222]">
                      Area efficiency &amp; layout
                    </h3>
                    <p className="mt-1 text-[13px] text-[#6a6a6a]">
                      Floorplate delivers {carpetEfficiencyPct}% usable Carpet-to-Super-Built-Up ratio.
                    </p>
                  </div>

                  <div className="space-y-2.5 rounded-[12px] border border-[#ebebeb] bg-white p-4 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-[#6a6a6a]">RERA Carpet Area</span>
                      <span className="font-semibold text-[#222222] tabular-nums">
                        {formatNumberIN(property.areaSqFt)} sq.ft.
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6a6a6a]">Super Built-Up Area</span>
                      <span className="font-semibold text-[#222222] tabular-nums">
                        {formatNumberIN(property.superAreaSqFt)} sq.ft.
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#ebebeb] pt-2">
                      <span className="text-[#6a6a6a]">Carpet Efficiency</span>
                      <span className="font-semibold text-[#222222] tabular-nums">
                        {carpetEfficiencyPct}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6a6a6a]">Orientation / Facing</span>
                      <span className="font-semibold text-[#222222]">{property.facing}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Section Anchor Bar */}
        <div className="sticky top-[110px] z-20 mt-4 overflow-x-auto no-scrollbar rounded-[12px] border border-[#ebebeb] bg-white/95 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center gap-1 whitespace-nowrap text-[13px] font-medium">
            {[
              { href: '#specs', label: 'Specs & Amenities' },
              { href: '#locality-insights', label: 'Locality & Ratings' },
              { href: '#price-trends', label: 'Price Trends' },
              { href: '#roi-calculator', label: 'EMI & Rental ROI' },
              { href: '#location-map', label: 'Map' },
              { href: '#similar-properties', label: 'Similar Properties' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-[#6a6a6a] transition hover:bg-[#f7f7f7] hover:text-[#222222]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* 2-Column Content */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Specs & Amenities */}
            <section
              id="specs"
              className="scroll-mt-44 rounded-[12px] border border-[#ebebeb] bg-white p-6"
            >
              <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                Configuration &amp; technical specs
              </h2>
              <p className="mt-1.5 text-[14px] leading-[1.43] text-[#6a6a6a]">
                {property.description}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { icon: Layers, label: 'Carpet area', value: `${formatNumberIN(property.areaSqFt)} sq.ft.` },
                  { icon: Building2, label: 'Super built-up', value: `${formatNumberIN(property.superAreaSqFt)} sq.ft.` },
                  { icon: Building2, label: 'Floor level', value: property.floorInfo },
                  { icon: Compass, label: 'Facing', value: property.facing },
                  { icon: Car, label: 'Parking slots', value: property.parkingSlots },
                  { icon: Clock, label: 'Possession', value: property.possessionDate, sub: property.propertyAge },
                ].map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div key={spec.label} className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                        <Icon className="h-3.5 w-3.5 text-[#222222]" />
                        {spec.label}
                      </div>
                      <div className="mt-1 text-[15px] font-semibold text-[#222222] tabular-nums">
                        {spec.value}
                      </div>
                      {spec.sub && <div className="text-[11px] text-[#6a6a6a]">{spec.sub}</div>}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-[#ebebeb] pt-5">
                <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                  Project amenities
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {property.amenities.map((am) => (
                    <span
                      key={am}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#ebebeb] bg-white px-3 py-1 text-[13px] text-[#222222]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#222222]" />
                      {am}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Locality Insights & Ratings */}
            <section
              id="locality-insights"
              className="scroll-mt-44 rounded-[12px] border border-[#ebebeb] bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                    Locality insights &amp; ratings in {property.locality}
                  </h2>
                  <p className="text-[13px] text-[#6a6a6a]">
                    Micro-market rate benchmark, transit distances &amp; resident scores
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1 text-[12px] font-semibold text-[#222222] tabular-nums">
                  <TrendingUp className="h-3.5 w-3.5 text-[#ff385c]" />
                  {property.appreciation3Yr} (3-Year Growth)
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                    {property.locality} avg. rate
                  </span>
                  <div className="mt-1 text-[20px] font-semibold text-[#222222] tabular-nums">
                    ₹{formatNumberIN(property.localityAvgPriceSqFt)}/sq.ft.
                  </div>
                </div>
                <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                    This property rate
                  </span>
                  <div className="mt-1 text-[20px] font-semibold text-[#222222] tabular-nums">
                    ₹{formatNumberIN(propRateSqFt)}/sq.ft.
                  </div>
                  <span className="text-[12px] text-[#6a6a6a] tabular-nums">
                    {Number(rateDeltaPct) >= 0 ? `+${rateDeltaPct}%` : `${rateDeltaPct}%`} vs locality avg
                  </span>
                </div>
                <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                    Resident rating
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-[20px] font-semibold text-[#222222] tabular-nums">
                    <span>{localityInsight?.ratings.overall || 4.6}</span>
                    <Star className="h-4 w-4 fill-[#222222] text-[#222222]" />
                    <span className="text-[12px] font-normal text-[#6a6a6a]">
                      ({localityInsight?.ratings.reviewCount || 250} reviews)
                    </span>
                  </div>
                  <span className="text-[12px] text-[#6a6a6a]">
                    {localityInsight?.demandTag || 'High institutional demand'}
                  </span>
                </div>
              </div>

              {localityInsight && (
                <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#ebebeb] pt-5 md:grid-cols-12">
                  <div className="space-y-2.5 md:col-span-5">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                      Feature ratings (out of 5.0)
                    </h3>
                    {[
                      { label: 'Connectivity & Metro', val: localityInsight.ratings.connectivity },
                      { label: 'Safety & Security', val: localityInsight.ratings.safety },
                      { label: 'Lifestyle & Retail', val: localityInsight.ratings.lifestyle },
                      { label: 'Environment & Greens', val: localityInsight.ratings.environment },
                    ].map((r) => (
                      <div key={r.label}>
                        <div className="flex justify-between text-[12px] font-medium text-[#222222]">
                          <span>{r.label}</span>
                          <span className="tabular-nums">{r.val} / 5</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#ebebeb]">
                          <div
                            className="h-full rounded-full bg-[#222222]"
                            style={{ width: `${(r.val / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 md:col-span-7">
                    <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-3.5">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#222222]">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        What residents &amp; investors like
                      </div>
                      <ul className="mt-1.5 space-y-1 text-[13px] text-[#6a6a6a]">
                        {localityInsight.pros.map((pro) => (
                          <li key={pro}>• {pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-3.5">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#222222]">
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Things to keep in mind
                      </div>
                      <ul className="mt-1.5 space-y-1 text-[13px] text-[#6a6a6a]">
                        {localityInsight.cons.map((con) => (
                          <li key={con}>• {con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 border-t border-[#ebebeb] pt-4">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                  Key transit &amp; business landmarks
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {property.landmarks.map((lm) => (
                    <div
                      key={lm.name}
                      className="inline-flex items-center gap-2 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3.5 py-1.5 text-[12px]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#ff385c]" />
                      <span className="font-medium text-[#222222]">{lm.name}</span>
                      <span className="rounded-full border border-[#ebebeb] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#222222] tabular-nums">
                        {lm.distance}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Price Trends */}
            {localityInsight && (
              <section
                id="price-trends"
                className="scroll-mt-44 rounded-[12px] border border-[#ebebeb] bg-white p-6"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                      {localityInsight.locality} price trend (₹/sq.ft.)
                    </h2>
                    <p className="text-[13px] text-[#6a6a6a]">
                      1Y Growth: <strong className="text-[#222222]">{localityInsight.yoyGrowth}</strong> · 3Y Growth:{' '}
                      <strong className="text-[#222222]">{localityInsight.threeYrGrowth}</strong> · Yield:{' '}
                      <strong className="text-[#222222]">{localityInsight.rentalYield}</strong>
                    </p>
                  </div>
                  <Link
                    to="/insights"
                    className="text-[13px] font-medium text-[#222222] underline"
                  >
                    Compare all cities
                  </Link>
                </div>
                <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-3">
                  <LocalityTrendChart data={localityInsight.quarterlyRates} height={175} />
                </div>
              </section>
            )}

            {/* Interactive EMI & Commercial Rental ROI Calculator */}
            <section
              id="roi-calculator"
              className="scroll-mt-44 rounded-[12px] border border-[#ebebeb] bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222]">
                    <Calculator className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                      Interactive EMI &amp; rental ROI
                    </h2>
                    <p className="text-[13px] text-[#6a6a6a]">
                      Adjust financing and rental assumptions in real time
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1 text-[12px] font-semibold text-[#222222] tabular-nums">
                  Price: {formatINR(property.priceInr)}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="space-y-4 md:col-span-6">
                  <div>
                    <div className="flex justify-between text-[13px] font-medium">
                      <span className="text-[#6a6a6a]">Down payment</span>
                      <span className="font-semibold text-[#222222] tabular-nums">
                        {downPaymentPct}% ({formatINR(downPaymentAmount)})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#222222]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[13px] font-medium">
                      <span className="text-[#6a6a6a]">Loan interest rate</span>
                      <span className="font-semibold text-[#222222] tabular-nums">{interestRate.toFixed(1)}% p.a.</span>
                    </div>
                    <input
                      type="range"
                      min={7.5}
                      max={12.0}
                      step={0.1}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#222222]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[13px] font-medium">
                      <span className="text-[#6a6a6a]">Loan tenure</span>
                      <span className="font-semibold text-[#222222] tabular-nums">{tenureYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={30}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#222222]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[13px] font-medium">
                      <span className="text-[#6a6a6a]">Expected monthly rent</span>
                      <span className="font-semibold text-[#222222] tabular-nums">
                        {formatExactINR(monthlyRentInput)}/mo
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20000}
                      max={Math.max(500000, Math.round(property.priceInr * 0.012))}
                      step={5000}
                      value={monthlyRentInput}
                      onChange={(e) => setMonthlyRentInput(Number(e.target.value))}
                      className="mt-1.5 w-full accent-[#ff385c]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-[#6a6a6a] tabular-nums">
                      <span>Maint: {formatExactINR(property.maintenanceMonthly)}/mo</span>
                      <span>Annual rent: {formatINR(monthlyRentInput * 12)}/yr</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-[12px] bg-[#222222] p-5 text-white md:col-span-6">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                      Estimated monthly EMI
                    </span>
                    <div className="mt-1 text-3xl font-bold text-white tabular-nums">
                      {formatExactINR(monthlyEmi)}
                      <span className="text-[14px] font-normal text-white/60"> / mo</span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-white/60 tabular-nums">
                      Loan: {formatINR(loanPrincipal)} · {tenureYears} yrs @ {interestRate.toFixed(1)}%
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
                    <div className="rounded-[8px] bg-white/10 p-3">
                      <span className="text-[11px] text-white/70">Gross rental yield</span>
                      <div className="mt-0.5 text-xl font-bold text-[#ff385c] tabular-nums">
                        {grossYield.toFixed(2)}%
                      </div>
                    </div>
                    <div className="rounded-[8px] bg-white/10 p-3">
                      <span className="text-[11px] text-white/70">Net yield (after maint.)</span>
                      <div className="mt-0.5 text-xl font-bold text-white tabular-nums">
                        {netYield.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-[8px] bg-white/10 px-3.5 py-2.5 text-[12px]">
                    <span className="text-white/75">Break-even timeline</span>
                    <span className="font-semibold text-white tabular-nums">
                      {breakEvenYears === 'N/A' ? 'N/A' : `${breakEvenYears} Years`}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Location Map */}
            <section
              id="location-map"
              className="scroll-mt-44 rounded-[12px] border border-[#ebebeb] bg-white p-6"
            >
              <h2 className="mb-3 text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                Where you’ll be: {property.locality}, {property.city}
              </h2>
              <PropertyMap properties={[property]} heightClass="h-[320px]" />
            </section>
          </div>

          {/* Right 4 Columns: Sticky Booking Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-44 rounded-[12px] border border-[#ebebeb] bg-white p-6 shadow-subtle">
              <div className="flex items-center justify-between border-b border-[#ebebeb] pb-3.5">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#ff385c]" />
                    Verified direct tour
                  </span>
                  <h2 className="text-[20px] font-semibold text-[#222222]">Book a site visit</h2>
                </div>
                <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-1 text-[11px] font-medium text-[#222222]">
                  {property.postedBy}
                </span>
              </div>

              <div className="mt-4">
                {phoneRevealed ? (
                  <div className="flex items-center justify-between rounded-[8px] border border-[#222222] bg-[#f7f7f7] px-3.5 py-2.5">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase text-[#6a6a6a]">
                        Verified {property.postedBy} desk
                      </span>
                      <span className="text-[14px] font-semibold text-[#222222] tabular-nums">
                        +91 98450 88210
                      </span>
                    </div>
                    <a
                      href="tel:+919845088210"
                      className="rounded-[8px] bg-[#222222] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-black"
                    >
                      Call now
                    </a>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleRevealPhone}
                    className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#222222] bg-white py-2.5 text-[13px] font-medium text-[#222222] transition hover:bg-[#f7f7f7]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    View {property.postedBy} phone number
                  </button>
                )}
              </div>

              {createdLead ? (
                <div className="mt-4 rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#ff385c]" />
                  <h3 className="mt-2 text-[16px] font-semibold text-[#222222]">
                    Visit request saved
                  </h3>
                  <p className="mt-1 text-[12px] text-[#6a6a6a]">
                    Scheduled for <strong className="text-[#222222]">{createdLead.preferredDate}</strong> (
                    {createdLead.preferredSlot}).
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      to="/leads"
                      className="inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[#222222] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-black"
                    >
                      Open Broker Lead Inbox (/leads)
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setCreatedLead(null)}
                      className="text-[12px] font-medium text-[#222222] underline"
                    >
                      Book another slot
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookVisit} className="mt-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisitMode('in_person')}
                      className={`flex flex-col items-start gap-1 rounded-[12px] border p-2.5 text-left transition ${
                        visitMode === 'in_person'
                          ? 'border-[#222222] bg-[#f7f7f7]'
                          : 'border-[#ebebeb] hover:border-[#222222]'
                      }`}
                    >
                      <CalendarCheck className="h-4 w-4 text-[#222222]" />
                      <span className="text-[12px] font-semibold text-[#222222]">In-person visit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitMode('video')}
                      className={`flex flex-col items-start gap-1 rounded-[12px] border p-2.5 text-left transition ${
                        visitMode === 'video'
                          ? 'border-[#222222] bg-[#f7f7f7]'
                          : 'border-[#ebebeb] hover:border-[#222222]'
                      }`}
                    >
                      <Video className="h-4 w-4 text-[#222222]" />
                      <span className="text-[12px] font-semibold text-[#222222]">Live video tour</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#6a6a6a]">Date</label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-2.5 py-2 text-[12px] font-medium text-[#222222] focus:border-[#222222] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#6a6a6a]">Slot</label>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-2 py-2 text-[12px] font-medium text-[#222222] focus:border-[#222222] focus:outline-none"
                      >
                        {VISIT_TIME_SLOTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#6a6a6a]">Full name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Priya Nair"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[14px] text-[#222222] placeholder:text-[#c1c1c1] focus:border-[#222222] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#6a6a6a]">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98450 00000"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="mt-1 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[14px] text-[#222222] placeholder:text-[#c1c1c1] focus:border-[#222222] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-[8px] bg-[#ff385c] py-3 text-[14px] font-semibold text-white transition hover:bg-[#e00b41]"
                  >
                    Book {visitMode === 'video' ? 'live video walkthrough' : 'site visit'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const text = encodeURIComponent(
                        `Hi, I want to schedule a site visit for ${property.title} (${property.locality}).`
                      );
                      window.open(`https://wa.me/919800000000?text=${text}`, '_blank', 'noopener,noreferrer');
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] py-2.5 text-[13px] font-medium text-[#222222] hover:bg-[#ebebeb]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section id="similar-properties" className="scroll-mt-44 mt-12">
            <div className="mb-5 flex items-center justify-between">
              <Link
                to={`/properties?category=${property.category}`}
                className="group inline-flex items-center gap-2 text-[22px] font-medium tracking-[-0.02em] text-[#222222]"
              >
                <span>Similar verified properties</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {similarProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-[#ebebeb] bg-white px-4 py-3 shadow-elevated lg:hidden">
        <div>
          <div className="text-[12px] text-[#6a6a6a] tabular-nums">
            EMI: <strong className="font-semibold text-[#222222]">{formatINR(monthlyEmi)}/mo</strong>
          </div>
          <div className="text-[15px] font-semibold text-[#222222] tabular-nums">
            {formatPropertyPrice(property)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setQuickVisitProperty(property)}
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#ff385c] px-5 py-2.5 text-[13px] font-semibold text-white"
        >
          <Calendar className="h-4 w-4" />
          Book visit
        </button>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxIdx(
                (idx) => (idx - 1 + property.images.length) % property.images.length
              )
            }
            className="absolute left-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="max-h-[82vh] max-w-5xl overflow-hidden rounded-[12px]">
            <img
              src={property.images[lightboxIdx]}
              alt={`${property.title} photo ${lightboxIdx + 1}`}
              className="max-h-[82vh] w-auto object-contain"
            />
          </div>

          <button
            type="button"
            onClick={() => setLightboxIdx((idx) => (idx + 1) % property.images.length)}
            className="absolute right-3 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-5 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-medium text-white backdrop-blur-sm tabular-nums">
            {lightboxIdx + 1} / {property.images.length} · Use ← / → keys or Esc
          </div>
        </div>
      )}
    </div>
  );
}
