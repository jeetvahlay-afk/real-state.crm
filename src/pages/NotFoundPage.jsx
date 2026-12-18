import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto mt-14 max-w-md rounded-2xl border border-edge bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600/10 text-teal-600">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="font-display text-xl font-bold text-ink">Page Not Found</h1>
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
      >
        Back to Dashboard
      </button>
    </div>
  );
}
