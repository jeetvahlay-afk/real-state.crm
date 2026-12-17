import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCRM } from '../../context/CRMContext';

export default function AccessRestricted({ moduleName = 'this module' }) {
  const { activeRole } = useCRM();

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-[#E7ECF2] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2A23A]/15 text-[#B86E08]">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="font-display text-lg font-semibold text-[#172B45]">
        Access Restricted for {activeRole?.name}
      </h2>
      <p className="mt-2 text-sm text-[#758397]">
        {activeRole?.name} does not have view permission for {moduleName}.
      </p>
      <div className="mt-6 flex justify-center">
        <Link
          to="/dashboard"
          className="rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
