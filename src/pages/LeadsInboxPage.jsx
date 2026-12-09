import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import { usePropVault } from '../context/PropVaultContext';
import { formatShortDate } from '../utils/formatters';

export default function LeadsInboxPage() {
  const { siteVisits, updateSiteVisitStatus, resetDemoData, showToast } = usePropVault();

  const [statusFilter, setStatusFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  const counts = useMemo(() => {
    return {
      total: siteVisits.length,
      new: siteVisits.filter((l) => l.status === 'new').length,
      confirmed: siteVisits.filter((l) => l.status === 'confirmed').length,
      completed: siteVisits.filter((l) => l.status === 'completed').length,
    };
  }, [siteVisits]);

  const filteredLeads = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return siteVisits.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (modeFilter !== 'all' && lead.visitMode !== modeFilter) return false;
      if (q) {
        const hay = `${lead.buyerName} ${lead.buyerPhone} ${lead.propertyTitle} ${lead.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [siteVisits, statusFilter, modeFilter, searchText]);

  const handleWhatsAppLead = (lead) => {
    const cleanPhone = lead.buyerPhone.replace(/[^\d]/g, '');
    const msg = encodeURIComponent(
      `Hi ${lead.buyerName}, confirming your ${
        lead.visitMode === 'video' ? 'Live Video Walkthrough' : 'Site Visit'
      } for ${lead.propertyTitle} on ${lead.preferredDate} (${lead.preferredSlot}).`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank', 'noopener,noreferrer');
    showToast(`Opened WhatsApp for ${lead.buyerName}`);
  };

  return (
    <div className="bg-[#f7f7f7] pb-20">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
              Broker &amp; Developer Pipeline
            </span>
            <h1 className="mt-1 text-[28px] font-bold leading-[1.3] text-[#222222]">
              Site visit lead inbox
            </h1>
            <p className="mt-1 text-[14px] text-[#6a6a6a]">
              Manage incoming site visit and live video tour requests synced via localStorage.
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex h-10 items-center gap-1.5 self-start rounded-[8px] border border-[#222222] bg-white px-4 text-[13px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset demo data
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { id: 'all', label: 'Total leads', count: counts.total, icon: null },
            { id: 'new', label: 'New requests', count: counts.new, icon: Clock },
            { id: 'confirmed', label: 'Confirmed visits', count: counts.confirmed, icon: CalendarCheck },
            { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
          ].map((kpi) => {
            const Icon = kpi.icon;
            const active = statusFilter === kpi.id;
            return (
              <button
                key={kpi.id}
                type="button"
                onClick={() => setStatusFilter(kpi.id)}
                className={`rounded-[12px] border p-4 text-left transition ${
                  active
                    ? 'border-[#222222] bg-[#222222] text-white'
                    : 'border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                }`}
              >
                <span
                  className={`inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider ${
                    active ? 'text-white/75' : 'text-[#6a6a6a]'
                  }`}
                >
                  {Icon && <Icon className={`h-3.5 w-3.5 ${kpi.id === 'new' && !active ? 'text-[#ff385c]' : ''}`} />}
                  {kpi.label}
                </span>
                <div className="mt-1 text-[28px] font-bold tabular-nums">{kpi.count}</div>
              </button>
            );
          })}
        </div>

        {/* Search & Mode Filters */}
        <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-[#ebebeb] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6a6a6a]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search buyer name, phone, or property..."
              className="w-full rounded-full border border-[#ebebeb] bg-[#f7f7f7] py-2 pl-9 pr-3 text-[13px] text-[#222222] placeholder:text-[#6a6a6a] focus:border-[#222222] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-medium text-[#6a6a6a]">Visit mode:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'in_person', label: 'In-Person' },
              { id: 'video', label: 'Live Video' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModeFilter(m.id)}
                className={`rounded-full border px-3.5 py-1 text-[12px] font-medium transition ${
                  modeFilter === m.id
                    ? 'border-[#222222] bg-[#222222] text-white'
                    : 'border-[#ebebeb] bg-white text-[#222222] hover:border-[#222222]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Leads Table */}
        <div className="mt-4 overflow-hidden rounded-[12px] border border-[#ebebeb] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#ebebeb] bg-[#f7f7f7] text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                  <th className="px-5 py-3.5">Buyer &amp; notes</th>
                  <th className="px-4 py-3.5">Phone / WhatsApp</th>
                  <th className="px-4 py-3.5">Property enquired</th>
                  <th className="px-4 py-3.5">Visit mode</th>
                  <th className="px-4 py-3.5">Preferred date &amp; slot</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb] text-[13px]">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-[14px] text-[#6a6a6a]">
                      No matching site-visit leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="transition hover:bg-[#f7f7f7]/70">
                      <td className="px-5 py-4 align-top">
                        <div className="font-semibold text-[#222222]">{lead.buyerName}</div>
                        {lead.notes && (
                          <p className="mt-0.5 max-w-[220px] line-clamp-2 text-[12px] text-[#6a6a6a]">
                            {lead.notes}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-top font-medium text-[#222222] tabular-nums">
                        {lead.buyerPhone}
                      </td>
                      <td className="max-w-[240px] px-4 py-4 align-top">
                        {lead.propertySlug ? (
                          <Link
                            to={`/property/${lead.propertySlug}`}
                            className="inline-flex items-start gap-1 font-medium text-[#222222] hover:underline"
                          >
                            <span className="line-clamp-2">{lead.propertyTitle}</span>
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6a6a6a]" />
                          </Link>
                        ) : (
                          <span className="font-medium text-[#222222]">{lead.propertyTitle}</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-top">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-1 text-[12px] font-medium text-[#222222]">
                          {lead.visitMode === 'video' ? (
                            <>
                              <Video className="h-3.5 w-3.5" />
                              Live Video
                            </>
                          ) : (
                            <>
                              <CalendarCheck className="h-3.5 w-3.5" />
                              In-Person
                            </>
                          )}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-top">
                        <div className="font-medium text-[#222222] tabular-nums">
                          {formatShortDate(lead.preferredDate)}
                        </div>
                        <div className="text-[12px] text-[#6a6a6a] tabular-nums">{lead.preferredSlot}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 align-top">
                        {lead.status === 'new' && (
                          <span className="inline-flex rounded-full bg-[#ff385c] px-2.5 py-1 text-[11px] font-semibold text-white">
                            New Request
                          </span>
                        )}
                        {lead.status === 'confirmed' && (
                          <span className="inline-flex rounded-full bg-[#222222] px-2.5 py-1 text-[11px] font-semibold text-white">
                            Scheduled
                          </span>
                        )}
                        {lead.status === 'completed' && (
                          <span className="inline-flex rounded-full border border-[#ebebeb] bg-[#f7f7f7] px-2.5 py-1 text-[11px] font-semibold text-[#6a6a6a]">
                            Completed
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {lead.status === 'new' && (
                            <button
                              type="button"
                              onClick={() => updateSiteVisitStatus(lead.id, 'confirmed')}
                              className="rounded-[8px] bg-[#222222] px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-black"
                            >
                              Mark scheduled
                            </button>
                          )}
                          {lead.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => updateSiteVisitStatus(lead.id, 'completed')}
                              className="rounded-[8px] border border-[#222222] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
                            >
                              Mark completed
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleWhatsAppLead(lead)}
                            className="inline-flex items-center gap-1 rounded-[8px] border border-[#ebebeb] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
