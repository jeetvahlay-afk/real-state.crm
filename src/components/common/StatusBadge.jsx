import React from 'react';
import { STATUS_BADGE_MAP } from '../../constants/crmConfig';

export default function StatusBadge({ status, className = '', size = 'sm' }) {
  const palette =
    STATUS_BADGE_MAP[status] || 'bg-[#758397]/12 text-[#5B6778] border-[#758397]/20';
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-medium whitespace-nowrap ${padding} ${palette} ${className}`}
    >
      {status}
    </span>
  );
}
