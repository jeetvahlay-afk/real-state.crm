const inrFullFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inNumberFormatter = new Intl.NumberFormat('en-IN');

/**
 * Format numeric amount as full Indian Rupee string (e.g., ₹2,50,000)
 */
export function formatINR(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '₹0';
  return inrFullFormatter.format(Math.round(Number(value)));
}

/**
 * Format numeric amount in compact Indian notation (Cr / L) or full INR
 */
export function formatINRCompact(value) {
  const num = Number(value) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 10000000) {
    const cr = abs / 10000000;
    const formatted = cr >= 100 ? cr.toFixed(0) : cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, '');
    return `${sign}₹${formatted} Cr`;
  }
  if (abs >= 100000) {
    const lakh = abs / 100000;
    const formatted = lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2).replace(/0$/, '');
    return `${sign}₹${formatted} L`;
  }
  return formatINR(num);
}

export function formatNumberIN(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0';
  return inNumberFormatter.format(Number(value));
}

export function formatArea(sqFt) {
  if (!sqFt) return '—';
  return `${inNumberFormatter.format(Number(sqFt))} Sq.Ft`;
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatRelativeSchedule(dateStr, referenceNow = new Date('2026-12-18T09:00:00+05:30')) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const timePart = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toUpperCase();

  const startOfRef = new Date(referenceNow.getFullYear(), referenceNow.getMonth(), referenceNow.getDate());
  const startOfDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfDate - startOfRef) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return `Today, ${timePart}`;
  if (diffDays === 1) return `Tomorrow, ${timePart}`;
  if (diffDays === -1) return `Yesterday, ${timePart}`;
  return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, ${timePart}`;
}

export function formatTimeAgo(dateStr, referenceNow = new Date('2026-12-18T10:15:00+05:30')) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = referenceNow.getTime() - d.getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(dateStr);
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}
