import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { usePropVault } from '../context/PropVaultContext';
import { ALL_CITIES, LOCALITY_INSIGHTS, PROPERTY_TYPES } from '../data/seedData';
import { calculateGrossYield, formatNumberIN } from '../utils/formatters';

const BUDGET_PRESETS = [
  { label: 'Any Budget', min: '', max: '' },
  { label: '₹50 L – ₹1.5 Cr', min: '5000000', max: '15000000' },
  { label: '₹1.5 Cr – ₹3.5 Cr', min: '15000000', max: '35000000' },
  { label: '₹3.5 Cr – ₹8 Cr', min: '35000000', max: '80000000' },
  { label: '₹8 Cr – ₹15 Cr+', min: '80000000', max: '150000000' },
];

const HERO_MODES = [
  { id: 'all', label: 'All Deals' },
  { id: 'buy', label: 'Buy Homes' },
  { id: 'commercial', label: 'Commercial ROI' },
  { id: 'lease', label: 'Lease' },
  { id: 'ready', label: 'Ready to Move' },
];

const CATEGORY_ICONS = [
  { label: 'Owner Direct', to: '/properties?postedBy=Owner', icon: Home },
  { label: 'Commercial ROI', to: '/properties?category=commercial&sort=yield_desc', icon: TrendingUp },
  { label: 'Ready Homes', to: '/properties?status=Ready%20to%20Move', icon: Building2 },
  { label: 'RERA Verified', to: '/properties?verified=1', icon: ShieldCheck },
  { label: 'Price Trends', to: '/insights', icon: BarChart3 },
  { label: 'EMI & Area', to: '/tools', icon: Calculator },
];

function PropertyCarouselRow({ title, to, properties }) {
  const scrollRef = useRef(null);

  const scrollByAmount = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
      {/* Airbnb Section Title with Arrow + Circular 32px Carousel Arrows */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          to={to}
          className="group inline-flex items-center gap-2 text-[22px] font-medium leading-[1.18] tracking-[-0.02em] text-[#222222]"
        >
          <span>{title}</span>
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#222222] shadow-sm transition hover:bg-[#f7f7f7]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#222222] shadow-sm transition hover:bg-[#f7f7f7]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Row on Mobile / Clean 4-Up Grid or Scroll on Desktop */}
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible"
      >
        {properties.map((prop) => (
          <div key={prop.id} className="w-[78vw] shrink-0 snap-start sm:w-auto">
            <PropertyCard property={prop} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { properties } = usePropVault();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all');
  const [propertyType, setPropertyType] = useState('');
  const [city, setCity] = useState('');
  const [budgetIdx, setBudgetIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return LOCALITY_INSIGHTS.slice(0, 5).map((l) => ({
        label: `${l.locality}, ${l.city}`,
        city: l.city,
        q: l.locality,
        meta: `₹${formatNumberIN(l.avgRateSqFt)}/sq.ft. · ${l.threeYrGrowth}`,
      }));
    }
    return LOCALITY_INSIGHTS.filter((l) =>
      `${l.locality} ${l.city}`.toLowerCase().includes(q)
    )
      .slice(0, 5)
      .map((l) => ({
        label: `${l.locality}, ${l.city}`,
        city: l.city,
        q: l.locality,
        meta: `₹${formatNumberIN(l.avgRateSqFt)}/sq.ft.`,
      }));
  }, [searchQuery]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (activeTab === 'buy' || activeTab === 'lease') params.set('mode', activeTab);
    if (activeTab === 'commercial') params.set('category', 'commercial');
    if (activeTab === 'ready') params.set('status', 'Ready to Move');
    if (propertyType) params.set('type', propertyType);
    if (city) params.set('city', city);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const budget = BUDGET_PRESETS[budgetIdx];
    if (budget?.min) params.set('minPrice', budget.min);
    if (budget?.max) params.set('maxPrice', budget.max);
    navigate(`/properties?${params.toString()}`);
  };

  const highYieldCommercial = useMemo(
    () =>
      properties
        .filter((p) => p.category === 'commercial')
        .sort(
          (a, b) =>
            calculateGrossYield(b.expectedMonthlyRent, b.priceInr) -
            calculateGrossYield(a.expectedMonthlyRent, a.priceInr)
        )
        .slice(0, 4),
    [properties]
  );

  const reraReadyHomes = useMemo(
    () =>
      properties
        .filter((p) => p.category === 'residential' && p.status === 'Ready to Move')
        .slice(0, 4),
    [properties]
  );

  const topBengaluruAndMumbai = useMemo(
    () =>
      properties
        .filter((p) => p.city === 'Bengaluru' || p.city === 'Mumbai')
        .slice(0, 4),
    [properties]
  );

  return (
    <div className="bg-[#f7f7f7] pb-16">
      {/* Quiet White Gallery Canvas Hero (Search Bar IS the Hero) */}
      <section className="relative border-b border-[#ebebeb] pt-6 pb-8">
        {/* Animated Gradient Background Layer (clipped safely so search dropdown stays visible) */}
        <div
          className="hero-gradient-animated pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="hero-orb-1 absolute -left-24 -top-24 h-80 w-80 rounded-full blur-2xl" />
          <div className="hero-orb-2 absolute -bottom-24 -right-20 h-96 w-96 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          {/* Pill Tabs Centered Above Search Capsule */}
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
            {HERO_MODES.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${activeTab === tab.id
                  ? 'bg-[#222222] text-white'
                  : 'text-[#6a6a6a] hover:bg-[#f7f7f7] hover:text-[#222222]'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Airbnb Floating Capsule Search Bar (max-w-[880px], rounded-full, shadow-subtle, Rausch #ff385c button) */}
          <form
            onSubmit={handleHeroSearch}
            className="mx-auto mt-5 flex max-w-[880px] flex-col rounded-3xl border border-[#ebebeb] bg-white p-2 shadow-subtle md:flex-row md:items-center md:rounded-full md:p-2"
          >
            {/* Segment 1: Where */}
            <div className="relative flex-1 px-4 py-2 md:py-1.5">
              <label className="block text-[12px] font-semibold text-[#222222]">Where</label>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => window.setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Whitefield, BKC, Baner..."
                className="w-full bg-transparent text-[14px] text-[#222222] placeholder:text-[#6a6a6a] focus:outline-none"
              />

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-2xl border border-[#ebebeb] bg-white py-2 shadow-menu">
                  {suggestions.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onMouseDown={() => {
                        setCity(item.city);
                        setSearchQuery(item.q);
                        setShowSuggestions(false);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] hover:bg-[#f7f7f7]"
                    >
                      <span className="flex items-center gap-2.5 font-medium text-[#222222]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f7f7f7]">
                          <MapPin className="h-4 w-4 text-[#222222]" />
                        </span>
                        {item.label}
                      </span>
                      <span className="text-[12px] text-[#6a6a6a] tabular-nums">{item.meta}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden h-8 w-[1px] bg-[#ebebeb] md:block" />

            {/* Segment 2: City & Type */}
            <div className="flex flex-1 gap-2 border-t border-[#ebebeb] px-4 py-2 md:border-t-0 md:py-1.5">
              <div className="flex-1 min-w-0">
                <label className="block text-[12px] font-semibold text-[#222222]">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-transparent text-[14px] text-[#6a6a6a] focus:text-[#222222] focus:outline-none"
                >
                  <option value="">All Cities</option>
                  {ALL_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-[1px] bg-[#ebebeb]" />
              <div className="flex-1 min-w-0 pl-1">
                <label className="block text-[12px] font-semibold text-[#222222]">Type</label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-transparent text-[14px] text-[#6a6a6a] focus:text-[#222222] focus:outline-none"
                >
                  <option value="">All Types</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hidden h-8 w-[1px] bg-[#ebebeb] md:block" />

            {/* Segment 3: Budget + Circular Rausch #ff385c Submit Button */}
            <div className="flex items-center justify-between gap-3 border-t border-[#ebebeb] pl-4 pr-1 py-2 md:border-t-0 md:py-1">
              <div className="min-w-0 flex-1">
                <label className="block text-[12px] font-semibold text-[#222222]">Budget</label>
                <select
                  value={budgetIdx}
                  onChange={(e) => setBudgetIdx(Number(e.target.value))}
                  className="w-full bg-transparent text-[14px] text-[#6a6a6a] focus:text-[#222222] focus:outline-none"
                >
                  {BUDGET_PRESETS.map((b, idx) => (
                    <option key={b.label} value={idx}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                aria-label="Search properties"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#ff385c] text-white transition hover:bg-[#e00b41]"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>

          {/* Category Icon Row (Airbnb monochrome outlined icon + 12px label) */}
          <div className="mx-auto mt-7 flex max-w-4xl items-center justify-between gap-4 overflow-x-auto no-scrollbar px-2">
            {CATEGORY_ICONS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  to={cat.to}
                  className="group flex shrink-0 flex-col items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-center transition hover:bg-[#f7f7f7]"
                >
                  <Icon className="h-6 w-6 stroke-[1.75] text-[#6a6a6a] transition group-hover:text-[#222222]" />
                  <span className="text-[12px] font-normal text-[#6a6a6a] group-hover:text-[#222222]">
                    {cat.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vertically Stacked 48px-Gapped Gallery Rows */}
      <div className="mt-10 space-y-12">
        <PropertyCarouselRow
          title="High-yield commercial spaces"
          to="/properties?category=commercial&sort=yield_desc"
          properties={highYieldCommercial}
        />

        <PropertyCarouselRow
          title="RERA-verified ready-to-move homes"
          to="/properties?category=residential&status=Ready%20to%20Move"
          properties={reraReadyHomes}
        />

        <PropertyCarouselRow
          title="Featured properties in Bengaluru & Mumbai"
          to="/properties"
          properties={topBengaluruAndMumbai}
        />

        {/* Quiet Monochrome Advisory & Post Property Strip */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-6 rounded-[14px] border border-[#ebebeb] bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                Direct Owner &amp; Developer Desk
              </span>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
                List your verified property for free or inspect live buyer leads
              </h2>
              <p className="mt-1.5 max-w-2xl text-[14px] text-[#6a6a6a]">
                Publish RERA-verified listings with carpet area breakdowns, model EMI and rental yields, or test the real-time Broker Lead Inbox.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                to="/post-property"
                className="inline-flex h-11 items-center rounded-[8px] bg-[#222222] px-5 text-[14px] font-medium text-white transition hover:bg-black"
              >
                Post property free
              </Link>
              <Link
                to="/leads"
                className="inline-flex h-11 items-center rounded-[8px] border border-[#222222] bg-white px-5 text-[14px] font-medium text-[#222222] transition hover:bg-[#f7f7f7]"
              >
                Broker Inbox (/leads)
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
