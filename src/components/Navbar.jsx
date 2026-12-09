import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Globe,
  Heart,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { usePropVault } from '../context/PropVaultContext';

const MEGA_MENUS = {
  buyers: {
    label: 'For Buyers',
    sections: [
      {
        id: 'buy-home',
        title: 'BUY A HOME',
        middleHeading: 'TOP CITIES',
        links: [
          { label: 'Property in Bengaluru', to: '/properties?mode=buy&city=Bengaluru' },
          { label: 'Property in Mumbai', to: '/properties?mode=buy&city=Mumbai' },
          { label: 'Property in Pune', to: '/properties?mode=buy&city=Pune' },
          { label: 'Property in Gurugram', to: '/properties?mode=buy&city=Gurugram' },
          { label: 'Property in Hyderabad', to: '/properties?mode=buy&city=Hyderabad' },
          { label: 'Ready to Move Homes (Zero GST)', to: '/properties?mode=buy&status=Ready%20to%20Move' },
          { label: 'Zero Brokerage Owner Deals', to: '/properties?mode=buy&postedBy=Owner' },
        ],
      },
      {
        id: 'land-plot',
        title: 'LAND / PLOT',
        middleHeading: 'RERA APPROVED PLOTS',
        links: [
          { label: 'Gated Villa Plots in Bengaluru', to: '/properties?type=Plot&city=Bengaluru' },
          { label: 'All Residential Plots', to: '/properties?type=Plot' },
          { label: 'Luxury Villas & Duplexes', to: '/properties?type=Villa' },
        ],
      },
      {
        id: 'commercial',
        title: 'COMMERCIAL',
        middleHeading: 'HIGH-YIELD ASSETS (8%+)',
        links: [
          { label: 'Grade-A Commercial Offices', to: '/properties?type=Commercial%20Office&sort=yield_desc' },
          { label: 'High-Street Retail Showrooms', to: '/properties?type=Retail%20Space&sort=yield_desc' },
          { label: 'All Commercial ROI Deals', to: '/properties?category=commercial&sort=yield_desc' },
        ],
      },
      {
        id: 'insights-tab',
        title: 'INSIGHTS',
        badge: 'NEW',
        middleHeading: 'MARKET INTELLIGENCE',
        links: [
          { label: 'Locality Price Trends (₹/sq.ft.)', to: '/insights' },
          { label: 'Resident Reviews & Ratings', to: '/insights' },
          { label: 'EMI & Commercial ROI Tools', to: '/tools' },
          { label: 'Indian Area Unit Converter', to: '/tools' },
        ],
      },
      {
        id: 'articles',
        title: 'ARTICLES & GUIDES',
        middleHeading: 'BUYER CHECKLISTS',
        links: [
          { label: 'Carpet vs. Super Built-Up Guide', to: '/insights' },
          { label: 'RERA Verification Playbook', to: '/insights' },
          { label: 'Stamp Duty Estimator', to: '/tools' },
        ],
      },
    ],
    promo: {
      eyebrow: 'INTRODUCING',
      title: 'Insights & ROI',
      to: '/insights',
      bullets: [
        'Understand localities & 3Y trends',
        'Read Resident Reviews & ratings',
        'Compare Gross vs. Net Rental Yield',
        'EMI, Budget & Area Tools',
      ],
    },
  },
  tenants: {
    label: 'For Tenants',
    sections: [
      {
        id: 'lease-homes',
        title: 'RENT / LEASE HOMES',
        middleHeading: 'FEATURED RENTALS',
        links: [
          { label: 'Luxury Apartments for Lease', to: '/properties?mode=lease&category=residential' },
          { label: 'Owner Direct Rentals (Zero Brokerage)', to: '/properties?mode=lease&postedBy=Owner' },
          { label: 'Indiranagar Expat Residences', to: '/properties?mode=lease&city=Bengaluru' },
        ],
      },
      {
        id: 'lease-commercial',
        title: 'COMMERCIAL LEASE',
        middleHeading: 'ENTERPRISE SPACES',
        links: [
          { label: 'Plug & Play Offices in Cyber City', to: '/properties?mode=lease&city=Gurugram' },
          { label: 'All Commercial Lease Floors', to: '/properties?mode=lease&category=commercial' },
          { label: 'Retail Spaces for Lease', to: '/properties?type=Retail%20Space' },
        ],
      },
    ],
    promo: {
      eyebrow: 'LIVE TOURS',
      title: 'Video Walkthroughs',
      to: '/properties?mode=lease',
      bullets: [
        'Schedule HD WhatsApp / Zoom tours',
        'Transparent monthly CAM charges',
        'Direct landlord & developer leasing',
      ],
    },
  },
  owners: {
    label: 'For Owners',
    sections: [
      {
        id: 'post-free',
        title: 'SELL OR LEASE PROPERTY',
        middleHeading: 'OWNER SERVICES',
        links: [
          { label: 'Post Property for FREE', to: '/post-property' },
          { label: 'View Owner-Listed Properties', to: '/properties?postedBy=Owner' },
          { label: 'Check Your Locality Avg. Rate', to: '/insights' },
        ],
      },
      {
        id: 'owner-tools',
        title: 'VALUATION & TOOLS',
        middleHeading: 'ESTIMATORS',
        links: [
          { label: 'Area Unit Converter (Sq.ft / Gaj)', to: '/tools' },
          { label: 'Stamp Duty & Registration Tool', to: '/tools' },
          { label: 'Manage Site Visit Requests', to: '/leads' },
        ],
      },
    ],
    promo: {
      eyebrow: 'ZERO COMMISSION',
      title: 'Post FREE Today',
      to: '/post-property',
      bullets: [
        'Go live in under 60 seconds',
        'RERA & carpet-area verified badge',
        'Receive visits directly in Lead Inbox',
      ],
    },
  },
  dealers: {
    label: 'Dealers / Builders',
    sections: [
      {
        id: 'lead-pipeline',
        title: 'BROKER LEAD INBOX',
        middleHeading: 'CRM & PIPELINE',
        links: [
          { label: 'Open Broker Lead Inbox (/leads)', to: '/leads' },
          { label: 'Post Project / Builder Inventory', to: '/post-property' },
          { label: 'View Direct Developer Listings', to: '/properties?postedBy=Developer' },
          { label: 'View Verified Broker Listings', to: '/properties?postedBy=Verified%20Broker' },
        ],
      },
      {
        id: 'commercial-desk',
        title: 'INSTITUTIONAL ROI DESK',
        middleHeading: 'UNDERWRITING',
        links: [
          { label: 'High-Yield Commercial Explorer', to: '/properties?category=commercial&sort=yield_desc' },
          { label: 'Side-by-Side Asset Comparison', to: '/properties' },
        ],
      },
    ],
    promo: {
      eyebrow: 'LIVE CRM DEMO',
      title: 'Broker Lead Inbox',
      to: '/leads',
      bullets: [
        'Track New, Scheduled & Completed visits',
        '1-click WhatsApp buyer confirmation',
        'Synced across tabs via localStorage',
      ],
    },
  },
  insights: {
    label: 'Insights',
    badge: 'NEW',
    sections: [
      {
        id: 'price-trends',
        title: 'PRICE TRENDS & RATINGS',
        middleHeading: 'MICRO-MARKETS',
        links: [
          { label: 'All City Price Trends & Charts', to: '/insights' },
          { label: 'Whitefield & Indiranagar Rates', to: '/insights' },
          { label: 'BKC & Worli Sea-Face Insights', to: '/insights' },
          { label: 'RERA Buyer Legal Checklists', to: '/insights' },
        ],
      },
      {
        id: 'calculators',
        title: 'CALCULATORS & TOOLS',
        middleHeading: 'UTILITIES',
        links: [
          { label: 'Home & Commercial EMI Calculator', to: '/tools' },
          { label: 'Budget & Loan Eligibility', to: '/tools' },
          { label: 'Indian Area Unit Converter', to: '/tools' },
          { label: 'Stamp Duty & Registration', to: '/tools' },
        ],
      },
    ],
    promo: {
      eyebrow: 'DATA HUB',
      title: 'PropVault Insights',
      to: '/insights',
      bullets: [
        'Quarterly ₹/sq.ft. appreciation curves',
        'Verified resident pros & cons',
        'Interactive EMI & Rental Yield models',
      ],
    },
  },
};

export default function Navbar() {
  const { shortlistedIds, siteVisits, setIsShortlistOpen } = usePropVault();
  const location = useLocation();
  const navRef = useRef(null);

  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [activeSubIdx, setActiveSubIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLeadsRoute = location.pathname.startsWith('/leads');
  const newLeadCount = siteVisits.filter((l) => l.status === 'new').length;

  useEffect(() => {
    setOpenMenuKey(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenuKey(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentMenu = openMenuKey ? MEGA_MENUS[openMenuKey] : null;
  const currentSection =
    currentMenu?.sections[activeSubIdx] || currentMenu?.sections[0] || null;

  return (
    <header ref={navRef} className="sticky top-0 z-40 w-full border-b border-[#ebebeb] bg-white">
      {/* Subtle Monochrome Top Switcher */}
      <div className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[#222222]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-1.5 text-[12px] sm:px-8 lg:px-10">
          <div className="flex items-center gap-2 whitespace-nowrap text-[#6a6a6a]">
            <span className="inline-flex items-center gap-1 font-medium text-[#222222]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff385c]" />
              100% RERA Verified
            </span>
            <span className="hidden text-[#c1c1c1] sm:inline">·</span>
            <span className="hidden sm:inline">
              Zero Brokerage Direct Builder &amp; Owner Deals
            </span>
          </div>

          {isLeadsRoute ? (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#222222] hover:underline"
            >
              <span>Broker Lead Inbox</span>
              <span className="text-[#6a6a6a]">·</span>
              <span>Switch to Buyer View (/)</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : (
            <Link
              to="/leads"
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#222222] hover:underline"
            >
              <span className="hidden sm:inline text-[#6a6a6a]">Buyer View ·</span>
              <span>Switch to Broker Lead Inbox (/leads)</span>
              {newLeadCount > 0 && (
                <span className="rounded-full bg-[#ff385c] px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                  {newLeadCount} new
                </span>
              )}
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Main 80px Airbnb-Style Header */}
      <div
        className="relative mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10"
        onMouseLeave={() => setOpenMenuKey(null)}
      >
        {/* Left: Rausch Coral-Red Brand Mark */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff385c] text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-[20px] font-bold tracking-[-0.02em] text-[#ff385c]">
            propvault
          </span>
        </Link>

        {/* Center: Clean Single-Line Tabs with 2px Hof Underline */}
        <nav className="hidden h-full items-center gap-2 lg:flex">
          {Object.entries(MEGA_MENUS).map(([key, menu]) => {
            const isOpen = openMenuKey === key;
            const isActiveRoute =
              (key === 'insights' && (location.pathname === '/insights' || location.pathname === '/tools')) ||
              (key === 'dealers' && location.pathname === '/leads') ||
              (key === 'buyers' && location.pathname === '/properties');

            return (
              <button
                key={key}
                type="button"
                onMouseEnter={() => {
                  setOpenMenuKey(key);
                  setActiveSubIdx(0);
                }}
                onClick={() => {
                  setOpenMenuKey(isOpen ? null : key);
                  setActiveSubIdx(0);
                }}
                className={`relative inline-flex h-full items-center gap-1 whitespace-nowrap px-3.5 text-[15px] font-medium transition ${
                  isOpen || isActiveRoute
                    ? 'text-[#222222]'
                    : 'text-[#6a6a6a] hover:text-[#222222]'
                }`}
              >
                <span>{menu.label}</span>
                {menu.badge && (
                  <span className="rounded-full bg-[#ff385c] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                    {menu.badge}
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    isOpen ? 'rotate-180 text-[#222222]' : 'text-[#6a6a6a]'
                  }`}
                />
                {(isOpen || isActiveRoute) && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-[#222222]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Become a Host / Post Property + Circular 40px Buttons */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            to="/post-property"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium text-[#222222] transition hover:bg-[#f7f7f7] sm:inline-flex"
          >
            <span>Post property</span>
            <span className="rounded-full bg-[#222222] px-2 py-0.5 text-[10px] font-semibold text-white">
              FREE
            </span>
          </Link>

          <Link
            to="/tools"
            title="Calculators & Area Tools"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222] transition hover:bg-[#ebebeb] md:inline-flex"
          >
            <Globe className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setIsShortlistOpen(true)}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[#f7f7f7] px-3.5 text-[14px] font-medium text-[#222222] transition hover:bg-[#ebebeb]"
          >
            <Heart
              className={`h-4 w-4 ${
                shortlistedIds.length > 0 ? 'fill-[#ff385c] text-[#ff385c]' : 'text-[#222222]'
              }`}
            />
            <span className="hidden sm:inline">Shortlisted</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#222222] px-1.5 text-[11px] font-semibold text-white tabular-nums">
              {shortlistedIds.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222] transition hover:bg-[#ebebeb] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Airbnb-Elevated 3-Column Mega-Dropdown */}
        {currentMenu && currentSection && (
          <div className="absolute left-4 right-4 top-full z-50 mt-1 hidden overflow-hidden rounded-2xl border border-[#ebebeb] bg-white shadow-menu lg:block sm:left-8 sm:right-8 lg:left-10 lg:right-10">
            <div className="grid grid-cols-12">
              {/* Left Sidebar */}
              <div className="col-span-3 flex flex-col justify-between border-r border-[#ebebeb] bg-[#f7f7f7] p-5">
                <div className="space-y-1">
                  {currentMenu.sections.map((sec, idx) => (
                    <button
                      key={sec.id}
                      type="button"
                      onMouseEnter={() => setActiveSubIdx(idx)}
                      onClick={() => setActiveSubIdx(idx)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[12px] font-semibold tracking-wide transition ${
                        activeSubIdx === idx
                          ? 'bg-white text-[#222222] shadow-sm'
                          : 'text-[#6a6a6a] hover:bg-white/60 hover:text-[#222222]'
                      }`}
                    >
                      <span>{sec.title}</span>
                      {sec.badge && (
                        <span className="rounded-full bg-[#ff385c] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                          {sec.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-6 border-t border-[#ebebeb] pt-4 text-[12px] text-[#6a6a6a]">
                  <p className="font-medium text-[#222222]">Advisory Desk</p>
                  <p className="mt-0.5 font-semibold text-[#222222] tabular-nums">
                    1800 41 99099 <span className="font-normal text-[#6a6a6a]">(9AM–11PM)</span>
                  </p>
                </div>
              </div>

              {/* Middle Links */}
              <div className="col-span-5 flex flex-col justify-between p-6">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                    {currentSection.middleHeading}
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {currentSection.links.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          onClick={() => setOpenMenuKey(null)}
                          className="block text-[14px] font-normal text-[#222222] transition hover:underline"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[#ebebeb] pt-3 text-[12px] text-[#6a6a6a]">
                  RERA-verified inventory · Instant site visits &amp; live video walkthroughs
                </div>
              </div>

              {/* Right Minimal Card */}
              <div className="col-span-4 p-6">
                <Link
                  to={currentMenu.promo.to}
                  onClick={() => setOpenMenuKey(null)}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[#ebebeb] bg-[#f7f7f7] p-5 transition hover:bg-white"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#222222] text-white">
                          <Sparkles className="h-4 w-4 text-[#ff385c]" />
                        </div>
                        <div>
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                            {currentMenu.promo.eyebrow}
                          </span>
                          <span className="text-[18px] font-semibold text-[#222222]">
                            {currentMenu.promo.title}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-[#222222] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <ul className="mt-4 space-y-2">
                      {currentMenu.promo.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-center gap-2 text-[13px] text-[#222222]"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ff385c]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#222222] group-hover:underline">
                    Explore now →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-[#ebebeb] bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1 text-[14px]">
            <Link
              to="/properties?mode=buy"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              For Buyers: Explore All
            </Link>
            <Link
              to="/properties?mode=lease"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              For Tenants: Rentals &amp; Office Lease
            </Link>
            <Link
              to="/properties?category=commercial&sort=yield_desc"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              Commercial ROI Explorer
            </Link>
            <Link
              to="/insights"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              Insights &amp; Price Trends
            </Link>
            <Link
              to="/tools"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              EMI, Budget &amp; Area Calculators
            </Link>
            <Link
              to="/post-property"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-lg bg-[#f7f7f7] px-3 py-2.5 font-medium text-[#222222]"
            >
              <span>Post Property</span>
              <span className="rounded-full bg-[#222222] px-2 py-0.5 text-[10px] font-semibold text-white">
                FREE
              </span>
            </Link>
            <Link
              to="/leads"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 font-medium text-[#222222] hover:bg-[#f7f7f7]"
            >
              <span>Broker Lead Inbox (/leads)</span>
              {newLeadCount > 0 && (
                <span className="rounded-full bg-[#ff385c] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                  {newLeadCount} new
                </span>
              )}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
