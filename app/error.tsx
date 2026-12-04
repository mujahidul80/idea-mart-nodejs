"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Caught by Error Boundary:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-900 p-4 font-sans">
      <h2 className="text-3xl font-black mb-4 uppercase tracking-tighter text-red-600">Database Offline</h2>
      <p className="text-slate-600 mb-8 text-center max-w-md">
        We couldn&apos;t reach the database server at <strong>localhost:3306</strong>. <br /><br />
        Please open your XAMPP, WAMP, or Docker control panel and click <strong>Start</strong> next to MySQL.
      </p>
      <button
        onClick={() => reset()}
        className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-8 rounded-lg uppercase tracking-widest text-sm transition-all"
      >
        I turned it on, Try Again
      </button>
    </div>
  );
}