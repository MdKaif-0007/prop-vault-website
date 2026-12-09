import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  MapPin,
  ShieldCheck,
  Star,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import LocalityTrendChart from '../components/LocalityTrendChart';
import { ALL_CITIES, INSITE_ARTICLES, LOCALITY_INSIGHTS } from '../data/seedData';
import { formatNumberIN } from '../utils/formatters';

export default function InsightsPage() {
  const [selectedCity, setSelectedCity] = useState('All');
  const [expandedArticleId, setExpandedArticleId] = useState(null);

  const filteredLocalities = useMemo(() => {
    if (selectedCity === 'All') return LOCALITY_INSIGHTS;
    return LOCALITY_INSIGHTS.filter((l) => l.city === selectedCity);
  }, [selectedCity]);

  return (
    <div className="bg-[#f7f7f7] pb-16">
      {/* Quiet White Header */}
      <section className="border-b border-[#ebebeb] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-10">
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
            Market Intelligence
          </span>
          <h1 className="mt-2 text-[28px] font-bold leading-[1.3] text-[#222222]">
            Price trends, locality ratings &amp; RERA guides
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] text-[#6a6a6a]">
            Track quarterly ₹/sq.ft. appreciation across India’s top residential and commercial micro-markets, compare rental yields, and inspect verified resident ratings.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {['All', ...ALL_CITIES].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
                  selectedCity === city
                    ? 'bg-[#222222] text-white'
                    : 'border border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                }`}
              >
                {city === 'All' ? 'All cities' : city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Locality Grid */}
      <section className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8 lg:px-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
            Micro-market appreciation &amp; livability ({filteredLocalities.length})
          </h2>
          <Link to="/tools" className="text-[14px] font-medium text-[#222222] hover:underline">
            EMI &amp; stamp duty tools →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredLocalities.map((loc) => (
            <article
              key={loc.id}
              className="flex flex-col rounded-[12px] border border-[#ebebeb] bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-[#222222]">
                      <MapPin className="h-4 w-4 text-[#ff385c]" />
                      {loc.locality}, {loc.city}
                    </span>
                    <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-0.5 text-[11px] font-medium text-[#222222]">
                      {loc.demandTag}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#6a6a6a]">
                    Est. Yield: <strong className="font-medium text-[#222222]">{loc.rentalYield}</strong>
                  </p>
                </div>

                <div className="text-right tabular-nums">
                  <div className="text-[20px] font-semibold text-[#222222]">
                    ₹{formatNumberIN(loc.avgRateSqFt)}/sq.ft.
                  </div>
                  <div className="inline-flex items-center gap-1 text-[12px] font-medium text-[#222222]">
                    <TrendingUp className="h-3.5 w-3.5 text-[#ff385c]" />
                    {loc.yoyGrowth} YoY · {loc.threeYrGrowth} (3Y)
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-3">
                <LocalityTrendChart data={loc.quarterlyRates} height={150} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-3.5 py-2.5 text-[12px]">
                <div className="flex items-center gap-1.5 font-semibold text-[#222222] tabular-nums">
                  <Star className="h-4 w-4 fill-[#222222] text-[#222222]" />
                  <span>{loc.ratings.overall} / 5</span>
                  <span className="font-normal text-[#6a6a6a]">
                    ({loc.ratings.reviewCount} reviews)
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-[12px] text-[#6a6a6a] tabular-nums">
                  <span>Connectivity: <strong className="text-[#222222]">{loc.ratings.connectivity}</strong></span>
                  <span>Safety: <strong className="text-[#222222]">{loc.ratings.safety}</strong></span>
                  <span>Lifestyle: <strong className="text-[#222222]">{loc.ratings.lifestyle}</strong></span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-2">
                <div className="rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] p-3">
                  <div className="flex items-center gap-1 font-semibold text-[#222222]">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Key highlights
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[#6a6a6a]">
                    {loc.pros.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] p-3">
                  <div className="flex items-center gap-1 font-semibold text-[#222222]">
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Watchouts
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[#6a6a6a]">
                    {loc.cons.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-auto pt-4">
                <Link
                  to={`/properties?city=${encodeURIComponent(loc.city)}&q=${encodeURIComponent(loc.locality)}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#222222] text-[13px] font-medium text-white transition hover:bg-black"
                >
                  Explore properties in {loc.locality}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Guides */}
      <section className="mx-auto mt-12 max-w-[1440px] px-4 sm:px-8 lg:px-10">
        <div className="mb-5 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#222222]" />
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#222222]">
            RERA checklists &amp; investor research guides
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {INSITE_ARTICLES.map((art) => {
            const isExpanded = expandedArticleId === art.id;
            return (
              <div
                key={art.id}
                className="rounded-[12px] border border-[#ebebeb] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-0.5 font-medium text-[#222222]">
                    {art.category}
                  </span>
                  <span className="text-[#6a6a6a]">{art.readTime}</span>
                </div>
                <h3 className="mt-3 text-[16px] font-semibold text-[#222222]">{art.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#6a6a6a]">{art.summary}</p>

                {isExpanded && (
                  <div className="mt-3 space-y-1.5 rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] p-3.5 text-[13px] text-[#222222]">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="h-4 w-4 text-[#ff385c]" />
                      Actionable takeaway
                    </div>
                    <p className="text-[#6a6a6a]">
                      Always verify the RERA registration ID on the official state registry (K-RERA, MahaRERA, HARERA, or TS-RERA), confirm Carpet Area vs. Super Built-Up loading, and model net yield after CAM charges before booking.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setExpandedArticleId(isExpanded ? null : art.id)}
                  className="mt-3 text-[13px] font-semibold text-[#222222] underline"
                >
                  {isExpanded ? 'Hide takeaway' : 'Read takeaway'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
