import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCRM } from '../../context/CRMContext';

export default function AccessRestricted() {
  const { activeRole } = useCRM();

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-edge bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-warning/15 text-warning-dark">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="font-display text-lg font-semibold text-ink">
        Access Restricted for {activeRole?.name}
      </h2>
      <div className="mt-6 flex justify-center">
        <Link
          to="/dashboard"
          className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
