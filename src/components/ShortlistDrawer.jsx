import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  GitCompare,
  Heart,
  MapPin,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import LazyImage from './LazyImage';
import { usePropVault } from '../context/PropVaultContext';
import { VISIT_TIME_SLOTS } from '../data/seedData';
import { formatNumberIN, formatPropertyPrice } from '../utils/formatters';

export default function ShortlistDrawer() {
  const {
    isShortlistOpen,
    setIsShortlistOpen,
    shortlistedProperties,
    toggleShortlist,
    toggleCompare,
    compareIds,
    setIsCompareOpen,
    addMultiPropertyVisits,
  } = usePropVault();

  const [showMultiVisitForm, setShowMultiVisitForm] = useState(false);
  const [visitMode, setVisitMode] = useState('in_person');
  const [preferredDate, setPreferredDate] = useState('2026-12-06');
  const [preferredSlot, setPreferredSlot] = useState(VISIT_TIME_SLOTS[1]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isShortlistOpen) return null;

  const handleMultiCompare = () => {
    shortlistedProperties.slice(0, 3).forEach((p) => {
      if (!compareIds.includes(p.id)) {
        toggleCompare(p.id);
      }
    });
    setIsShortlistOpen(false);
    setIsCompareOpen(true);
  };

  const handleMultiSubmit = (e) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || shortlistedProperties.length === 0) return;
    addMultiPropertyVisits({
      targetProperties: shortlistedProperties,
      buyerName,
      buyerPhone,
      visitMode,
      preferredDate,
      preferredSlot,
    });
    setSubmitted(true);
  };

  const closeDrawer = () => {
    setIsShortlistOpen(false);
    setShowMultiVisitForm(false);
    setSubmitted(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f7f7] text-[#ff385c]">
              <Heart className="h-4 w-4 fill-[#ff385c]" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#222222]">
                Shortlisted ({shortlistedProperties.length})
              </h2>
              <p className="text-[12px] text-[#6a6a6a]">
                Revisit saved deals or book a multi-site tour
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f7f7] text-[#222222] hover:bg-[#ebebeb]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {shortlistedProperties.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f7f7f7] text-[#6a6a6a]">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-[#222222]">
                No shortlisted properties yet
              </h3>
              <p className="mt-1 max-w-xs text-[13px] text-[#6a6a6a]">
                Tap the heart icon on any listing to save it here for comparison and multi-property tours.
              </p>
              <Link
                to="/properties"
                onClick={closeDrawer}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#222222] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black"
              >
                Explore properties
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {shortlistedProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="flex gap-3 rounded-[12px] border border-[#ebebeb] bg-white p-3"
                >
                  <Link
                    to={`/property/${prop.slug}`}
                    onClick={closeDrawer}
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-[8px]"
                  >
                    <LazyImage src={prop.images[0]} alt={prop.title} wrapperClassName="h-full w-full" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#222222] tabular-nums">
                        {formatPropertyPrice(prop)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleShortlist(prop.id)}
                        className="rounded-full p-1 text-[#6a6a6a] hover:bg-[#f7f7f7] hover:text-[#ff385c]"
                        title="Remove from shortlist"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <Link
                      to={`/property/${prop.slug}`}
                      onClick={closeDrawer}
                      className="mt-0.5 block truncate text-[13px] font-medium text-[#222222] hover:underline"
                    >
                      {prop.title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#6a6a6a]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {prop.locality}, {prop.city}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6a6a6a] tabular-nums">
                      {formatNumberIN(prop.areaSqFt)} sq.ft. carpet · {prop.status}
                    </p>
                  </div>
                </div>
              ))}

              {showMultiVisitForm && (
                <div className="mt-4 rounded-[12px] border border-[#ebebeb] bg-[#f7f7f7] p-4">
                  {submitted ? (
                    <div className="text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-[#ff385c]" />
                      <h4 className="mt-2 text-[14px] font-semibold text-[#222222]">
                        Multi-Property Tour Scheduled!
                      </h4>
                      <p className="mt-1 text-[12px] text-[#6a6a6a]">
                        All {shortlistedProperties.length} visits added to Broker Lead Inbox.
                      </p>
                      <Link
                        to="/leads"
                        onClick={closeDrawer}
                        className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#222222] underline"
                      >
                        Inspect in Broker Lead Inbox →
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={handleMultiSubmit} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[#222222]">
                          Schedule Tour ({shortlistedProperties.length} Properties)
                        </h4>
                        <button
                          type="button"
                          onClick={() => setShowMultiVisitForm(false)}
                          className="text-[12px] text-[#6a6a6a] hover:text-[#222222]"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setVisitMode('in_person')}
                          className={`flex items-center justify-center gap-1.5 rounded-[8px] border px-2.5 py-2 text-[12px] font-medium ${
                            visitMode === 'in_person'
                              ? 'border-[#222222] bg-[#222222] text-white'
                              : 'border-[#ebebeb] bg-white text-[#222222]'
                          }`}
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                          In-Person
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisitMode('video')}
                          className={`flex items-center justify-center gap-1.5 rounded-[8px] border px-2.5 py-2 text-[12px] font-medium ${
                            visitMode === 'video'
                              ? 'border-[#222222] bg-[#222222] text-white'
                              : 'border-[#ebebeb] bg-white text-[#222222]'
                          }`}
                        >
                          <Video className="h-3.5 w-3.5" />
                          Live Video
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          required
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="rounded-[8px] border border-[#ebebeb] bg-white px-2.5 py-2 text-[12px] text-[#222222]"
                        />
                        <select
                          value={preferredSlot}
                          onChange={(e) => setPreferredSlot(e.target.value)}
                          className="rounded-[8px] border border-[#ebebeb] bg-white px-2 py-2 text-[12px] text-[#222222]"
                        >
                          {VISIT_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Your Full Name"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        className="w-full rounded-[8px] border border-[#ebebeb] bg-white px-3 py-2 text-[13px] text-[#222222] placeholder:text-[#6a6a6a]"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Phone / WhatsApp (+91 ...)"
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        className="w-full rounded-[8px] border border-[#ebebeb] bg-white px-3 py-2 text-[13px] text-[#222222] placeholder:text-[#6a6a6a]"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-[8px] bg-[#ff385c] py-2.5 text-[13px] font-semibold text-white hover:bg-[#e00b41]"
                      >
                        Confirm multi-property tour
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {shortlistedProperties.length > 0 && (
          <div className="space-y-2 border-t border-[#ebebeb] bg-[#f7f7f7] p-4">
            {!showMultiVisitForm && (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setShowMultiVisitForm(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#222222] px-4 py-3 text-[14px] font-medium text-white transition hover:bg-black"
              >
                <CalendarCheck className="h-4 w-4" />
                Book multi-property visit ({shortlistedProperties.length})
              </button>
            )}
            {shortlistedProperties.length >= 2 && (
              <button
                type="button"
                onClick={handleMultiCompare}
                className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#222222] bg-white px-4 py-2.5 text-[13px] font-medium text-[#222222] transition hover:bg-[#f7f7f7]"
              >
                <GitCompare className="h-4 w-4" />
                Compare shortlisted side-by-side
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
