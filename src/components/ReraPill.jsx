import React, { useState } from 'react';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { usePropVault } from '../context/PropVaultContext';
import { getReraAuthorityName } from '../utils/formatters';

export default function ReraPill({ reraId, compact = false }) {
  const { showToast } = usePropVault();
  const [copied, setCopied] = useState(false);
  const authority = getReraAuthorityName(reraId);

  const handleCopy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(reraId).catch(() => {});
    }
    setCopied(true);
    showToast(`Copied RERA ID (${authority})`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`${authority}: Click to copy RERA Registration ID`}
      className={`group inline-flex items-center gap-1.5 rounded-full border border-[#ebebeb] bg-[#f7f7f7] text-[#222222] transition hover:bg-[#ebebeb] ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-[12px]'
      }`}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#222222]" />
      <span className="font-semibold">RERA</span>
      <span className="max-w-[140px] truncate font-mono text-[11px] text-[#6a6a6a] tabular-nums sm:max-w-[230px]">
        {reraId}
      </span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 text-[#ff385c]" />
      ) : (
        <Copy className="h-3 w-3 shrink-0 text-[#6a6a6a] opacity-70 group-hover:opacity-100" />
      )}
    </button>
  );
}
