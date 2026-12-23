"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">We couldn&apos;t load this page</h1>
      <p className="mt-3 text-slate-600">
        The events server may be waking up after a quiet period. Please try again in a few seconds.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
      >
        Try again
      </button>
    </div>
  );
}
