import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  ChevronRight,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import HorizontalPropertyCard from '../components/HorizontalPropertyCard';
import PropertyMap from '../components/PropertyMap';
import { usePropVault } from '../context/PropVaultContext';
import { ALL_AMENITIES, ALL_CITIES, PROPERTY_TYPES } from '../data/seedData';
import { calculateGrossYield, formatINR, formatNumberIN } from '../utils/formatters';

const POSTED_BY_OPTIONS = ['All', 'Developer', 'Verified Broker', 'Owner'];

export default function ExplorerPage() {
  const { properties } = usePropVault();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid' | 'map'
  const [hoveredId, setHoveredId] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const mode = searchParams.get('mode') || 'all';
  const category = searchParams.get('category') || 'all';
  const type = searchParams.get('type') || '';
  const city = searchParams.get('city') || '';
  const minPrice = Number(searchParams.get('minPrice') || 0);
  const maxPrice = Number(searchParams.get('maxPrice') || 150000000);
  const minArea = Number(searchParams.get('minArea') || 0);
  const status = searchParams.get('status') || '';
  const postedBy = searchParams.get('postedBy') || 'All';
  const verifiedOnly = searchParams.get('verified') === '1';
  const zeroBrokerageOnly = searchParams.get('zeroBrokerage') === '1';
  const amenitiesParam = searchParams.get('amenities') || '';
  const selectedAmenities = useMemo(
    () => (amenitiesParam ? amenitiesParam.split(',').filter(Boolean) : []),
    [amenitiesParam]
  );
  const sort = searchParams.get('sort') || 'featured';
  const query = searchParams.get('q') || '';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (
      value === '' ||
      value === null ||
      value === undefined ||
      value === 'all' ||
      value === 'All' ||
      value === false
    ) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next, { replace: true });
  };

  const toggleAmenity = (amenity) => {
    const exists = selectedAmenities.includes(amenity);
    const updated = exists
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];
    updateParam('amenities', updated.join(','));
  };

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const appliedChips = useMemo(() => {
    const chips = [];
    if (mode !== 'all') chips.push({ key: 'mode', label: mode === 'buy' ? 'For Sale' : 'For Lease' });
    if (category !== 'all')
      chips.push({ key: 'category', label: category === 'commercial' ? 'Commercial' : 'Residential' });
    if (city) chips.push({ key: 'city', label: city });
    if (type) chips.push({ key: 'type', label: type });
    if (minPrice > 0) chips.push({ key: 'minPrice', label: `Min ${formatINR(minPrice)}` });
    if (maxPrice < 150000000) chips.push({ key: 'maxPrice', label: `Max ${formatINR(maxPrice)}` });
    if (minArea > 0) chips.push({ key: 'minArea', label: `${formatNumberIN(minArea)}+ sq.ft.` });
    if (status) chips.push({ key: 'status', label: status });
    if (postedBy !== 'All') chips.push({ key: 'postedBy', label: postedBy });
    if (verifiedOnly) chips.push({ key: 'verified', label: 'Verified On-Site' });
    if (zeroBrokerageOnly) chips.push({ key: 'zeroBrokerage', label: 'Zero Brokerage' });
    if (query) chips.push({ key: 'q', label: `"${query}"` });
    return chips;
  }, [
    mode,
    category,
    city,
    type,
    minPrice,
    maxPrice,
    minArea,
    status,
    postedBy,
    verifiedOnly,
    zeroBrokerageOnly,
    query,
  ]);

  const activeFilterCount = appliedChips.length + selectedAmenities.length;

  const filteredProperties = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (mode !== 'all' && p.listingMode !== mode) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (type && p.propertyType !== type) return false;
      if (city && p.city !== city) return false;
      if (p.priceInr < minPrice) return false;
      if (p.priceInr > maxPrice) return false;
      if (p.areaSqFt < minArea) return false;
      if (status && p.status !== status) return false;
      if (postedBy !== 'All' && p.postedBy !== postedBy) return false;
      if (verifiedOnly && !p.verifiedOnSite) return false;
      if (zeroBrokerageOnly && !p.zeroBrokerage) return false;
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every((am) => p.amenities.includes(am));
        if (!hasAll) return false;
      }
      if (qLower) {
        const haystack = `${p.title} ${p.locality} ${p.city} ${p.reraId} ${p.propertyType}`.toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') return [...list].sort((a, b) => a.priceInr - b.priceInr);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.priceInr - a.priceInr);
    if (sort === 'yield_desc') {
      return [...list].sort(
        (a, b) =>
          calculateGrossYield(b.expectedMonthlyRent, b.priceInr) -
          calculateGrossYield(a.expectedMonthlyRent, a.priceInr)
      );
    }
    if (sort === 'area_desc') return [...list].sort((a, b) => b.areaSqFt - a.areaSqFt);
    return list;
  }, [
    properties,
    mode,
    category,
    type,
    city,
    minPrice,
    maxPrice,
    minArea,
    status,
    postedBy,
    verifiedOnly,
    zeroBrokerageOnly,
    selectedAmenities,
    query,
    sort,
  ]);

  const FilterControls = () => (
    <div className="space-y-5">
      {(appliedChips.length > 0 || selectedAmenities.length > 0) && (
        <div className="border-b border-[#ebebeb] pb-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#222222]">Applied filters</span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[12px] font-medium text-[#222222] underline"
            >
              Clear all
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {appliedChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateParam(chip.key, '')}
                className="inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-1 text-[11px] font-medium text-[#222222] hover:bg-[#ebebeb]"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-[#6a6a6a]" />
              </button>
            ))}
            {selectedAmenities.map((am) => (
              <button
                key={am}
                type="button"
                onClick={() => toggleAmenity(am)}
                className="inline-flex items-center gap-1 rounded-full border border-[#222222] bg-[#222222] px-2.5 py-1 text-[11px] font-medium text-white"
              >
                <span>{am}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verified Toggle */}
      <div className="flex items-center justify-between border-b border-[#ebebeb] pb-4">
        <div>
          <span className="block text-[13px] font-semibold text-[#222222]">Verified properties</span>
          <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6a6a6a]">
            <BadgeCheck className="h-3.5 w-3.5 text-[#222222]" />
            On-site RERA audited
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={verifiedOnly}
          onClick={() => updateParam('verified', verifiedOnly ? '' : '1')}
          className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors ${
            verifiedOnly ? 'bg-[#222222]' : 'bg-[#dddddd]'
          }`}
        >
          <span
            className={`mt-0.5 inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              verifiedOnly ? 'translate-x-4' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Budget */}
      <div className="border-b border-[#ebebeb] pb-4">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-semibold text-[#222222]">Budget</label>
          <span className="text-[12px] font-medium text-[#6a6a6a] tabular-nums">
            {maxPrice >= 150000000 ? 'No max' : `Up to ${formatINR(maxPrice)}`}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <select
            value={minPrice}
            onChange={(e) => updateParam('minPrice', Number(e.target.value) === 0 ? '' : e.target.value)}
            className="rounded-[8px] border border-[#ebebeb] bg-white px-2.5 py-2 text-[12px] font-medium text-[#222222]"
          >
            <option value={0}>No min</option>
            <option value={5000000}>₹50 L</option>
            <option value={10000000}>₹1 Cr</option>
            <option value={25000000}>₹2.5 Cr</option>
            <option value={50000000}>₹5 Cr</option>
          </select>
          <select
            value={maxPrice}
            onChange={(e) =>
              updateParam('maxPrice', Number(e.target.value) === 150000000 ? '' : e.target.value)
            }
            className="rounded-[8px] border border-[#ebebeb] bg-white px-2.5 py-2 text-[12px] font-medium text-[#222222]"
          >
            <option value={150000000}>No max</option>
            <option value={15000000}>₹1.5 Cr</option>
            <option value={35000000}>₹3.5 Cr</option>
            <option value={75000000}>₹7.5 Cr</option>
            <option value={100000000}>₹10 Cr</option>
          </select>
        </div>
        <input
          type="range"
          min={10000000}
          max={150000000}
          step={2500000}
          value={maxPrice}
          onChange={(e) =>
            updateParam('maxPrice', Number(e.target.value) === 150000000 ? '' : e.target.value)
          }
          className="mt-3 w-full accent-[#222222]"
        />
      </div>

      {/* Type of Property */}
      <div className="border-b border-[#ebebeb] pb-4">
        <label className="block text-[13px] font-semibold text-[#222222]">Type of property</label>
        <div className="mt-2.5 flex flex-col items-start gap-1.5">
          {PROPERTY_TYPES.map((t) => {
            const active = type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => updateParam('type', active ? '' : t)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition ${
                  active
                    ? 'border-[#222222] bg-[#222222] text-white'
                    : 'border-[#ebebeb] bg-white text-[#6a6a6a] hover:border-[#222222] hover:text-[#222222]'
                }`}
              >
                <Plus className={`h-3 w-3 ${active ? 'rotate-45' : ''}`} />
                <span>{t}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* City & Listing Mode */}
      <div className="space-y-3 border-b border-[#ebebeb] pb-4">
        <div>
          <label className="block text-[13px] font-semibold text-[#222222]">City</label>
          <select
            value={city}
            onChange={(e) => updateParam('city', e.target.value)}
            className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-white px-2.5 py-2 text-[13px] font-medium text-[#222222]"
          >
            <option value="">All Cities</option>
            {ALL_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#222222]">Listing mode</label>
          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[8px] bg-[#f7f7f7] p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'buy', label: 'Buy' },
              { id: 'lease', label: 'Lease' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParam('mode', item.id)}
                className={`rounded-[6px] py-1 text-[12px] font-medium transition ${
                  mode === item.id
                    ? 'bg-white text-[#222222] shadow-sm'
                    : 'text-[#6a6a6a] hover:text-[#222222]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#222222]">Category</label>
          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[8px] bg-[#f7f7f7] p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'commercial', label: 'Comm.' },
              { id: 'residential', label: 'Resi.' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParam('category', item.id)}
                className={`rounded-[6px] py-1 text-[12px] font-medium transition ${
                  category === item.id
                    ? 'bg-white text-[#222222] shadow-sm'
                    : 'text-[#6a6a6a] hover:text-[#222222]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Min Carpet Area */}
      <div className="border-b border-[#ebebeb] pb-4">
        <div className="flex items-center justify-between">
          <label className="text-[13px] font-semibold text-[#222222]">Min carpet area</label>
          <span className="text-[12px] font-medium text-[#6a6a6a] tabular-nums">
            {minArea === 0 ? 'Any' : `${formatNumberIN(minArea)}+ sq.ft.`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={4000}
          step={250}
          value={minArea}
          onChange={(e) => updateParam('minArea', Number(e.target.value) === 0 ? '' : e.target.value)}
          className="mt-2 w-full accent-[#222222]"
        />
      </div>

      {/* Amenities */}
      <div>
        <label className="block text-[13px] font-semibold text-[#222222]">Amenities</label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ALL_AMENITIES.slice(0, 8).map((am) => {
            const active = selectedAmenities.includes(am);
            return (
              <button
                key={am}
                type="button"
                onClick={() => toggleAmenity(am)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-[#222222] bg-[#222222] text-white'
                    : 'border-[#ebebeb] bg-white text-[#6a6a6a] hover:border-[#222222] hover:text-[#222222]'
                }`}
              >
                {am}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#f7f7f7] pb-24">
      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8 lg:px-10">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-1.5 text-[12px] text-[#6a6a6a]">
          <Link to="/" className="hover:text-[#222222] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#222222]">
            {city ? `Properties in ${city}` : 'All Verified Properties'}
          </span>
        </nav>

        <div className="flex gap-7">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-24 rounded-[12px] border border-[#ebebeb] bg-white p-5">
              <FilterControls />
            </div>
          </aside>

          {/* Main Results Column */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222] tabular-nums">
                {filteredProperties.length} verified properties{' '}
                <span className="text-[#6a6a6a] font-normal">
                  {city ? `in ${city}` : 'across India'}
                </span>
              </h1>

              {/* Search box */}
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6a6a6a]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => updateParam('q', e.target.value)}
                  placeholder="Search locality, project, RERA..."
                  className="w-full rounded-full border border-[#ebebeb] bg-white py-2 pl-9 pr-8 text-[13px] text-[#222222] placeholder:text-[#6a6a6a] focus:border-[#222222] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => updateParam('q', '')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6a6a6a] hover:text-[#222222]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Quiet Locality Insights Strip */}
            <Link
              to="/insights"
              className="mt-3 flex items-center justify-between rounded-[12px] border border-[#ebebeb] bg-white px-4 py-2.5 text-[13px] transition hover:border-[#c1c1c1]"
            >
              <span className="flex items-center gap-2 text-[#6a6a6a]">
                <MapPin className="h-4 w-4 shrink-0 text-[#ff385c]" />
                <span>
                  Explore{' '}
                  <strong className="font-semibold text-[#222222]">
                    {city
                      ? `${city} locality price trends & resident reviews`
                      : 'Whitefield, BKC & Baner price trends and resident ratings'}
                  </strong>
                </span>
              </span>
              <span className="shrink-0 font-semibold text-[#222222] hover:underline">
                View insights →
              </span>
            </Link>

            {/* Quick Pill Filter Strip + Sort + View Mode Switcher */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-[12px] border border-[#ebebeb] bg-white px-4 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-3 py-1.5 text-[12px] font-medium text-[#222222] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                </button>

                {POSTED_BY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateParam('postedBy', opt)}
                    className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                      postedBy === opt
                        ? 'border-[#222222] bg-[#222222] text-white'
                        : 'border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                    }`}
                  >
                    {opt === 'Developer' ? 'Direct Builder' : opt}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    updateParam('status', status === 'Ready to Move' ? '' : 'Ready to Move')
                  }
                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                    status === 'Ready to Move'
                      ? 'border-[#222222] bg-[#222222] text-white'
                      : 'border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                  }`}
                >
                  Ready to Move
                </button>

                <button
                  type="button"
                  onClick={() => updateParam('zeroBrokerage', zeroBrokerageOnly ? '' : '1')}
                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${
                    zeroBrokerageOnly
                      ? 'border-[#222222] bg-[#222222] text-white'
                      : 'border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                  }`}
                >
                  Zero Brokerage
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="rounded-full border border-[#ebebeb] bg-white px-3 py-1.5 text-[12px] font-medium text-[#222222] focus:border-[#222222] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="yield_desc">Highest Rental Yield %</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="area_desc">Largest Carpet Area</option>
                </select>

                <div className="inline-flex rounded-full border border-[#ebebeb] bg-[#f7f7f7] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium transition ${
                      viewMode === 'list' ? 'bg-white text-[#222222] shadow-sm' : 'text-[#6a6a6a]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium transition ${
                      viewMode === 'grid' ? 'bg-white text-[#222222] shadow-sm' : 'text-[#6a6a6a]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('map')}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium transition ${
                      viewMode === 'map' ? 'bg-white text-[#222222] shadow-sm' : 'text-[#6a6a6a]'
                    }`}
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    <span>Map</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Results Canvas */}
            <div className="mt-5">
              {filteredProperties.length === 0 ? (
                <div className="rounded-[12px] border border-[#ebebeb] bg-white p-12 text-center">
                  <h3 className="text-[18px] font-semibold text-[#222222]">
                    No matching properties found
                  </h3>
                  <p className="mt-1 text-[14px] text-[#6a6a6a]">
                    Try clearing one of your applied filters or widening your budget range.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#222222] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset all filters
                  </button>
                </div>
              ) : viewMode === 'map' ? (
                <PropertyMap
                  properties={filteredProperties}
                  highlightedId={hoveredId}
                  heightClass="h-[680px]"
                />
              ) : viewMode === 'list' ? (
                <div className="space-y-4">
                  {filteredProperties.map((prop) => (
                    <HorizontalPropertyCard
                      key={prop.id}
                      property={prop}
                      onHover={setHoveredId}
                      isHighlighted={hoveredId === prop.id}
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProperties.map((prop) => (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      onHover={setHoveredId}
                      isHighlighted={hoveredId === prop.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <h3 className="text-[16px] font-semibold text-[#222222]">
                Filters ({filteredProperties.length} results)
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterControls />
            </div>
            <div className="border-t border-[#ebebeb] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-[8px] bg-[#222222] py-3 text-[14px] font-medium text-white"
              >
                Show {filteredProperties.length} properties
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
