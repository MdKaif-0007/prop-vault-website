/**
 * Authentic Indian currency & real-estate calculation helpers.
 */

export function formatINR(amount, { showDecimals = true } = {}) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹0';
  }
  const num = Number(amount);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 10000000) {
    const cr = abs / 10000000;
    const formatted = showDecimals
      ? Number(cr.toFixed(2)).toString()
      : Math.round(cr).toString();
    return `${sign}₹${formatted} Cr`;
  }

  if (abs >= 100000) {
    const lakh = abs / 100000;
    const formatted = showDecimals
      ? Number(lakh.toFixed(lakh >= 10 ? 1 : 2)).toString()
      : Math.round(lakh).toString();
    return `${sign}₹${formatted} L`;
  }

  return `${sign}₹${new Intl.NumberFormat('en-IN').format(Math.round(abs))}`;
}

export function formatExactINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹0';
  }
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(Number(amount)))}`;
}

export function formatNumberIN(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '0';
  return new Intl.NumberFormat('en-IN').format(Math.round(Number(num)));
}

export function formatPricePerSqFt(priceInr, areaSqFt) {
  if (!priceInr || !areaSqFt) return 'N/A';
  const rate = Math.round(priceInr / areaSqFt);
  return `₹${new Intl.NumberFormat('en-IN').format(rate)}/sq.ft.`;
}

export function getRatePerSqFt(priceInr, areaSqFt) {
  if (!priceInr || !areaSqFt) return 0;
  return Math.round(priceInr / areaSqFt);
}

export function calculateGrossYield(monthlyRent, priceInr) {
  if (!monthlyRent || !priceInr) return 0;
  return ((monthlyRent * 12) / priceInr) * 100;
}

export function calculateNetYield(monthlyRent, maintenanceMonthly, priceInr) {
  if (!monthlyRent || !priceInr) return 0;
  const netAnnual = Math.max(0, (monthlyRent - (maintenanceMonthly || 0)) * 12);
  return (netAnnual / priceInr) * 100;
}

export function calculateEMI(principal, annualRatePercent, tenureYears) {
  if (!principal || principal <= 0 || !tenureYears || tenureYears <= 0) return 0;
  if (!annualRatePercent || annualRatePercent <= 0) {
    return principal / (tenureYears * 12);
  }
  const monthlyRate = annualRatePercent / 12 / 100;
  const months = tenureYears * 12;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

export function formatPropertyPrice(property) {
  if (!property) return 'N/A';
  if (property.listingMode === 'lease') {
    const monthly = property.expectedMonthlyRent || property.priceInr;
    return `${formatINR(monthly)}/mo`;
  }
  return formatINR(property.priceInr);
}

export function formatShortDate(dateStr) {
  if (!dateStr) return 'Flexible';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getReraAuthorityName(reraId = '') {
  if (reraId.includes('/KA/')) return 'Karnataka RERA (K-RERA)';
  if (reraId.startsWith('P519') || reraId.startsWith('P521')) return 'Maharashtra RERA (MahaRERA)';
  if (reraId.includes('HARERA')) return 'Haryana RERA (HARERA Gurugram)';
  if (reraId.startsWith('P024')) return 'Telangana RERA (TS-RERA)';
  return 'State RERA Registry';
}
