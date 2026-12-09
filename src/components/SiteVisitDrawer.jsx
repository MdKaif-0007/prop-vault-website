import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { usePropVault } from '../context/PropVaultContext';
import { VISIT_TIME_SLOTS } from '../data/seedData';
import { formatPropertyPrice } from '../utils/formatters';

export default function SiteVisitDrawer() {
  const { quickVisitProperty, setQuickVisitProperty, addSiteVisit } = usePropVault();

  const [visitMode, setVisitMode] = useState('in_person');
  const [preferredDate, setPreferredDate] = useState('2026-12-06');
  const [preferredSlot, setPreferredSlot] = useState(VISIT_TIME_SLOTS[1]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [createdLead, setCreatedLead] = useState(null);

  if (!quickVisitProperty) return null;

  const handleClose = () => {
    setQuickVisitProperty(null);
    setCreatedLead(null);
    setBuyerName('');
    setBuyerPhone('');
    setNotes('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) return;
    const lead = addSiteVisit({
      property: quickVisitProperty,
      buyerName,
      buyerPhone,
      visitMode,
      preferredDate,
      preferredSlot,
      notes,
    });
    setCreatedLead(lead);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff385c]" />
              RERA-Verified Direct Tour
            </span>
            <h2 className="text-[16px] font-semibold text-[#222222]">Book a site visit</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222] hover:bg-[#ebebeb]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[16px] font-semibold text-[#222222] tabular-nums">
                {formatPropertyPrice(quickVisitProperty)}
              </span>
              <span className="rounded-full border border-[#ebebeb] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#222222]">
                {quickVisitProperty.postedBy}
              </span>
            </div>
            <p className="mt-1 text-[14px] font-medium text-[#222222]">
              {quickVisitProperty.title}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#6a6a6a]">
              <MapPin className="h-3.5 w-3.5" />
              {quickVisitProperty.locality}, {quickVisitProperty.city}
            </p>
          </div>

          {createdLead ? (
            <div className="mt-6 rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#ff385c]" />
              <h3 className="mt-3 text-[18px] font-semibold text-[#222222]">
                Site visit confirmed
              </h3>
              <p className="mt-1.5 text-[13px] text-[#6a6a6a]">
                Your{' '}
                <strong className="text-[#222222]">
                  {createdLead.visitMode === 'video' ? 'Live Video Walkthrough' : 'In-Person Site Visit'}
                </strong>{' '}
                for <strong className="text-[#222222]">{createdLead.preferredDate}</strong> (
                {createdLead.preferredSlot}) has been routed to the {quickVisitProperty.postedBy}.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  to="/leads"
                  onClick={handleClose}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[#222222] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-black"
                >
                  View lead in Broker Inbox (/leads)
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-[8px] border border-[#222222] bg-white px-4 py-2 text-[13px] font-medium text-[#222222] hover:bg-[#f7f7f7]"
                >
                  Continue browsing
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                  1. Visit mode
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setVisitMode('in_person')}
                    className={`flex flex-col items-start gap-1 rounded-[12px] border p-3 text-left transition ${
                      visitMode === 'in_person'
                        ? 'border-[#222222] bg-[#f7f7f7] text-[#222222]'
                        : 'border-[#ebebeb] bg-white text-[#6a6a6a] hover:border-[#222222]'
                    }`}
                  >
                    <CalendarCheck className="h-4 w-4 text-[#222222]" />
                    <span className="text-[13px] font-semibold text-[#222222]">In-person visit</span>
                    <span className="text-[11px] text-[#6a6a6a]">On-site guided tour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisitMode('video')}
                    className={`flex flex-col items-start gap-1 rounded-[12px] border p-3 text-left transition ${
                      visitMode === 'video'
                        ? 'border-[#222222] bg-[#f7f7f7] text-[#222222]'
                        : 'border-[#ebebeb] bg-white text-[#6a6a6a] hover:border-[#222222]'
                    }`}
                  >
                    <Video className="h-4 w-4 text-[#222222]" />
                    <span className="text-[13px] font-semibold text-[#222222]">Live video tour</span>
                    <span className="text-[11px] text-[#6a6a6a]">HD WhatsApp / Zoom</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#222222]">Preferred date</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[13px] text-[#222222] focus:border-[#222222] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#222222]">Time slot</label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-2.5 py-2 text-[13px] text-[#222222] focus:border-[#222222] focus:outline-none"
                  >
                    {VISIT_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#222222]">Full name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Aarav Sharma"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] text-[#222222] placeholder:text-[#c1c1c1] focus:border-[#222222] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#222222]">
                  Phone / WhatsApp number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98450 00000"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2.5 text-[14px] text-[#222222] placeholder:text-[#c1c1c1] focus:border-[#222222] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#222222]">
                  Notes (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Floor plan PDF, tenant lock-in, or parking availability..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-[#ebebeb] px-3 py-2 text-[13px] text-[#222222] placeholder:text-[#c1c1c1] focus:border-[#222222] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-[8px] bg-[#ff385c] py-3 text-[14px] font-semibold text-white transition hover:bg-[#e00b41]"
              >
                Confirm {visitMode === 'video' ? 'video walkthrough' : 'site visit'}
              </button>
              <p className="text-center text-[11px] text-[#6a6a6a]">
                Instant calendar &amp; WhatsApp confirmation
              </p>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
