import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto mt-14 max-w-md rounded-2xl border border-[#E7ECF2] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#078C91]/10 text-[#078C91]">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="font-display text-xl font-bold text-[#172B45]">Page Not Found</h1>
      <p className="mt-2 text-xs leading-relaxed text-[#758397]">
        The requested CRM route does not exist or has moved. Return to the dashboard to continue.
      </p>
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="mt-5 rounded-lg bg-[#078C91] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06757a]"
      >
        Back to Dashboard
      </button>
    </div>
  );
}
