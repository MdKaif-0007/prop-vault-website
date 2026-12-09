import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, ShieldCheck, X } from 'lucide-react';
import LazyImage from './LazyImage';
import { usePropVault } from '../context/PropVaultContext';
import {
  calculateGrossYield,
  calculateNetYield,
  formatExactINR,
  formatNumberIN,
  formatPricePerSqFt,
  formatPropertyPrice,
} from '../utils/formatters';

export default function CompareTrayAndModal() {
  const {
    compareProperties,
    toggleCompare,
    clearCompare,
    isCompareOpen,
    setIsCompareOpen,
    setQuickVisitProperty,
  } = usePropVault();

  return (
    <>
      {/* Sticky Bottom Compare Bar */}
      {compareProperties.length > 0 && !isCompareOpen && (
        <div className="fixed bottom-4 left-1/2 z-30 w-[95%] max-w-3xl -translate-x-1/2 rounded-full border border-[#ebebeb] bg-[#222222] px-4 py-2.5 text-white shadow-elevated">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff385c] px-3 py-1 text-[12px] font-semibold text-white">
                <GitCompare className="h-3.5 w-3.5" />
                Compare ({compareProperties.length}/3)
              </span>
              {compareProperties.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12px]"
                >
                  <span className="max-w-[130px] truncate font-medium">
                    {p.locality} · {formatPropertyPrice(p)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    className="text-white/70 hover:text-white"
                    aria-label="Remove from compare"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="rounded-full px-3 py-1.5 text-[12px] font-medium text-white/75 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={compareProperties.length < 2}
                onClick={() => setIsCompareOpen(true)}
                className="rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-[#222222] transition hover:bg-[#f7f7f7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {compareProperties.length < 2 ? 'Select 1 more' : 'Compare now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isCompareOpen && compareProperties.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
            onClick={() => setIsCompareOpen(false)}
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[14px] border border-[#ebebeb] bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#ebebeb] px-6 py-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#222222]">
                  Side-by-side property comparison
                </h2>
                <p className="text-[13px] text-[#6a6a6a]">
                  Compare price, carpet efficiency, rental yield, RERA registration &amp; possession
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222] hover:bg-[#ebebeb]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                <thead>
                  <tr>
                    <th className="w-44 border-b border-[#ebebeb] pb-4 pr-4 text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                      Specification
                    </th>
                    {compareProperties.map((prop) => (
                      <th key={prop.id} className="border-b border-[#ebebeb] px-3 pb-4 align-top">
                        <div className="relative mb-2.5 h-28 w-full overflow-hidden rounded-[12px]">
                          <LazyImage src={prop.images[0]} alt={prop.title} wrapperClassName="h-full w-full" />
                          <button
                            type="button"
                            onClick={() => toggleCompare(prop.id)}
                            className="absolute right-2 top-2 rounded-full bg-[#222222]/80 p-1 text-white hover:bg-[#ff385c]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <Link
                          to={`/property/${prop.slug}`}
                          onClick={() => setIsCompareOpen(false)}
                          className="line-clamp-2 text-[14px] font-semibold text-[#222222] hover:underline"
                        >
                          {prop.title}
                        </Link>
                        <p className="mt-0.5 text-[12px] font-normal text-[#6a6a6a]">
                          {prop.locality}, {prop.city}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb] text-[13px]">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Price / Lease</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-semibold text-[#222222] tabular-nums">
                        {formatPropertyPrice(p)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Price / sq.ft.</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-medium text-[#222222] tabular-nums">
                        {formatPricePerSqFt(p.priceInr, p.areaSqFt)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Carpet Area</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-medium text-[#222222] tabular-nums">
                        {formatNumberIN(p.areaSqFt)} sq.ft.
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Super Built-Up</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-[#6a6a6a] tabular-nums">
                        {formatNumberIN(p.superAreaSqFt)} sq.ft.
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Gross Rental Yield</td>
                    {compareProperties.map((p) => {
                      const gross = calculateGrossYield(p.expectedMonthlyRent, p.priceInr);
                      const net = calculateNetYield(p.expectedMonthlyRent, p.maintenanceMonthly, p.priceInr);
                      return (
                        <td key={p.id} className="px-3 py-3 tabular-nums">
                          {gross > 0 ? (
                            <div>
                              <span className="inline-flex rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-0.5 text-[12px] font-semibold text-[#222222]">
                                {gross.toFixed(2)}% Gross
                              </span>
                              <div className="mt-0.5 text-[11px] text-[#6a6a6a]">
                                {net.toFixed(2)}% Net · {formatExactINR(p.expectedMonthlyRent)}/mo
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#c1c1c1]">Plot / Self-use</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Maintenance</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-[#222222] tabular-nums">
                        {formatExactINR(p.maintenanceMonthly)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Floor &amp; Facing</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-[#222222]">
                        <div>{p.floorInfo}</div>
                        <div className="text-[12px] text-[#6a6a6a]">{p.facing} Facing</div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">Possession</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3">
                        <span className="inline-flex rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-0.5 text-[12px] font-medium text-[#222222]">
                          {p.status} ({p.possessionDate})
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6a6a6a]">RERA ID</td>
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-3">
                        <div className="inline-flex items-center gap-1 rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] px-2 py-1 font-mono text-[11px] text-[#222222]">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#222222]" />
                          <span className="break-all">{p.reraId}</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4" />
                    {compareProperties.map((p) => (
                      <td key={p.id} className="px-3 py-4">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompareOpen(false);
                              setQuickVisitProperty(p);
                            }}
                            className="rounded-[8px] bg-[#222222] px-3 py-2 text-[13px] font-medium text-white hover:bg-black"
                          >
                            Book site visit
                          </button>
                          <Link
                            to={`/property/${p.slug}`}
                            onClick={() => setIsCompareOpen(false)}
                            className="rounded-[8px] border border-[#222222] px-3 py-2 text-center text-[13px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
                          >
                            View details
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
