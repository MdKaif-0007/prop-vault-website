import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, PlusCircle, ShieldCheck } from 'lucide-react';
import { usePropVault } from '../context/PropVaultContext';
import {
  ALL_AMENITIES,
  ALL_CITIES,
  CITY_COORDINATES,
  PROPERTY_TYPES,
} from '../data/seedData';
import { formatINR } from '../utils/formatters';

export default function PostPropertyPage() {
  const { addProperty } = usePropVault();
  const navigate = useNavigate();

  const [postedBy, setPostedBy] = useState('Owner');
  const [listingMode, setListingMode] = useState('buy');
  const [propertyType, setPropertyType] = useState('Luxury Apartment');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Whitefield');
  const [title, setTitle] = useState('');
  const [priceInr, setPriceInr] = useState(16500000);
  const [expectedMonthlyRent, setExpectedMonthlyRent] = useState(65000);
  const [areaSqFt, setAreaSqFt] = useState(1450);
  const [superAreaSqFt, setSuperAreaSqFt] = useState(1820);
  const [floorInfo, setFloorInfo] = useState('7th of 18 Floors');
  const [facing, setFacing] = useState('East');
  const [status, setStatus] = useState('Ready to Move');
  const [reraId, setReraId] = useState('PRM/KA/RERA/1251/446/PR/240118/006421');
  const [selectedAmenities, setSelectedAmenities] = useState([
    '100% Power Backup',
    '24x7 Security',
    'EV Charging',
  ]);
  const [description, setDescription] = useState('');

  const category =
    propertyType === 'Commercial Office' || propertyType === 'Retail Space'
      ? 'commercial'
      : 'residential';

  const toggleAmenity = (am) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((a) => a !== am) : [...prev, am]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle =
      title.trim() || `${propertyType} in ${locality}, ${city}`;
    const slugBase = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSlug = `${slugBase}-${Date.now().toString().slice(-4)}`;
    const baseCoord = CITY_COORDINATES[city] || CITY_COORDINATES.Bengaluru;

    const newProp = {
      id: `prop-${Date.now()}`,
      slug: uniqueSlug,
      title: cleanTitle,
      listingMode,
      category,
      propertyType,
      postedBy,
      city,
      locality: locality.trim() || city,
      priceInr: Number(priceInr),
      areaSqFt: Number(areaSqFt),
      superAreaSqFt: Number(superAreaSqFt),
      expectedMonthlyRent: Number(expectedMonthlyRent),
      maintenanceMonthly: Math.round(Number(areaSqFt) * 4.5),
      status,
      possessionDate: status === 'Ready to Move' ? 'Immediate Possession' : 'Dec 2027',
      facing,
      floorInfo,
      parkingSlots: '2 Covered Slots',
      propertyAge: status === 'Ready to Move' ? 'New Ready Inventory' : 'Under Construction',
      reraId: reraId.trim() || 'PRM/KA/RERA/1251/446/PR/240118/006421',
      zeroBrokerage: postedBy === 'Owner' || postedBy === 'Developer',
      verifiedOnSite: true,
      localityAvgPriceSqFt: Math.round(Number(priceInr) / Math.max(1, Number(areaSqFt))),
      appreciation3Yr: '+19.4%',
      coordinates: {
        lat: baseCoord.lat + (Math.random() - 0.5) * 0.025,
        lng: baseCoord.lng + (Math.random() - 0.5) * 0.025,
      },
      landmarks: [
        { name: `${locality} Metro Station`, distance: '650 m' },
        { name: `${city} Business Corridor`, distance: '1.8 km' },
        { name: `${city} International Airport`, distance: '30 mins' },
      ],
      amenities: selectedAmenities,
      images:
        category === 'commercial'
          ? [
              'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
            ]
          : [
              'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            ],
      floorPlanUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
      description:
        description.trim() ||
        `RERA-registered ${propertyType} in ${locality}, ${city} posted directly by ${postedBy}. Includes ${formatINR(
          Number(priceInr)
        )} valuation and transparent carpet area specification.`,
    };

    addProperty(newProp);
    navigate(`/property/${newProp.slug}`);
  };

  return (
    <div className="bg-[#f7f7f7] pb-16">
      <section className="border-b border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
            Free for Owners, Builders &amp; Verified Brokers
          </span>
          <h1 className="mt-2 text-[28px] font-bold leading-[1.3] text-[#222222]">
            Post your property on PropVault
          </h1>
          <p className="mt-1 text-[14px] text-[#6a6a6a]">
            Publish your verified listing with RERA ID, Carpet vs. Super Built-Up area, and instant site-visit booking.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-4xl px-4 sm:px-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-[12px] border border-[#ebebeb] bg-white p-6 sm:p-8"
        >
          <div>
            <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#222222]">
              <Building2 className="h-4 w-4 text-[#ff385c]" />
              1. Who is posting &amp; property category
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Posted by</label>
                <select
                  value={postedBy}
                  onChange={(e) => setPostedBy(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  <option value="Owner">Owner (Zero Brokerage)</option>
                  <option value="Developer">Developer (Direct Builder)</option>
                  <option value="Verified Broker">Verified Broker</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Listing mode</label>
                <select
                  value={listingMode}
                  onChange={(e) => setListingMode(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  <option value="buy">For Sale (Buy)</option>
                  <option value="lease">For Lease / Rent</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Property type</label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-[#ebebeb] pt-6">
            <h2 className="text-[16px] font-semibold text-[#222222]">
              2. Location &amp; listing headline
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  {ALL_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Locality</label>
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g., Whitefield, BKC, Baner..."
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] text-[#222222]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Headline</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sobha Dream Acres, 3 BHK East Facing Corner Unit"
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] text-[#222222]"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#ebebeb] pt-6">
            <h2 className="text-[16px] font-semibold text-[#222222]">
              3. Pricing, carpet area &amp; RERA ID
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">
                  Asset price (₹): {formatINR(priceInr)}
                </label>
                <input
                  type="number"
                  required
                  min={1000000}
                  step={100000}
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] font-semibold text-[#222222] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">
                  Expected monthly rent (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={expectedMonthlyRent}
                  onChange={(e) => setExpectedMonthlyRent(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] font-semibold text-[#222222] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Possession status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  <option value="Ready to Move">Ready to Move</option>
                  <option value="Under Construction">Under Construction</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Carpet area (sq.ft.)</label>
                <input
                  type="number"
                  required
                  min={200}
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] font-semibold text-[#222222] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">
                  Super built-up (sq.ft.)
                </label>
                <input
                  type="number"
                  required
                  min={200}
                  value={superAreaSqFt}
                  onChange={(e) => setSuperAreaSqFt(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] font-semibold text-[#222222] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Facing</label>
                <select
                  value={facing}
                  onChange={(e) => setFacing(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3 py-2.5 text-[14px] font-medium text-[#222222]"
                >
                  <option value="East">East</option>
                  <option value="North-East">North-East</option>
                  <option value="North">North</option>
                  <option value="West">West</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#6a6a6a]">Floor info</label>
                <input
                  type="text"
                  value={floorInfo}
                  onChange={(e) => setFloorInfo(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] text-[#222222]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-1 text-[12px] font-medium text-[#6a6a6a]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#222222]" />
                  RERA registration ID
                </label>
                <input
                  type="text"
                  required
                  value={reraId}
                  onChange={(e) => setReraId(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 font-mono text-[13px] text-[#222222]"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#ebebeb] pt-6">
            <h2 className="text-[16px] font-semibold text-[#222222]">4. Amenities &amp; overview</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_AMENITIES.map((am) => {
                const active = selectedAmenities.includes(am);
                return (
                  <button
                    key={am}
                    type="button"
                    onClick={() => toggleAmenity(am)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-medium transition ${
                      active
                        ? 'border-[#222222] bg-[#222222] text-white'
                        : 'border-[#ebebeb] bg-white text-[#6a6a6a]'
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {am}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight metro distance, tenant lock-in, Vastu orientation, parking..."
              className="mt-4 w-full rounded-[8px] border border-[#ebebeb] px-3.5 py-2.5 text-[14px] text-[#222222]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#ebebeb] pt-5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-[8px] bg-[#ff385c] px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-[#e00b41]"
            >
              <PlusCircle className="h-4 w-4" />
              Publish verified property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
