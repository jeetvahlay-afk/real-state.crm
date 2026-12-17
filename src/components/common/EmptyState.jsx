import React from 'react';
import { FolderOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No matching records found',
  description = 'Try adjusting your search or filter criteria, or create a new record.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E7ECF2] bg-white px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#758397]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-sm font-semibold text-[#172B45]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#758397]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
