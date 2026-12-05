const inrFormatterCache = new Map();

export function formatINR(value, { maximumFractionDigits = 0 } = {}) {
  if (!Number.isFinite(value)) {
    return '₹0';
  }

  const normalized = Object.is(value, -0) ? 0 : value;
  let formatter = inrFormatterCache.get(maximumFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits,
    });
    inrFormatterCache.set(maximumFractionDigits, formatter);
  }

  return formatter.format(normalized);
}

export function formatCompactINR(value) {
  if (!Number.isFinite(value)) {
    return '₹0';
  }

  if (value >= 10000000) {
    const cr = value / 10000000;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(1)}Cr`;
  }
  if (value >= 100000) {
    const lakh = value / 100000;
    return `₹${Number.isInteger(lakh) ? lakh : lakh.toFixed(1)}L`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }

  return formatINR(value);
}

export function formatPercentage(value, decimals = 1) {
  if (!Number.isFinite(value)) {
    return '0%';
  }

  const rounded = Number(value.toFixed(decimals));
  return `${rounded}%`;
}

export function formatIndianNumber(rawValue) {
  const str = String(rawValue ?? '');
  if (!/^\d+$/.test(str)) {
    return str;
  }

  const normalized = str.replace(/^0+(?=\d)/, '');
  if (normalized.length <= 3) {
    return normalized;
  }

  const lastThree = normalized.slice(-3);
  const leading = normalized.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${leading},${lastThree}`;
}

export function parseAmountInput(rawText) {
  const cleaned = String(rawText ?? '').replace(/[,\s₹]/g, '');
  if (/^\d+$/.test(cleaned)) {
    return cleaned.replace(/^0+(?=\d)/, '');
  }
  return cleaned;
}
