"use client";

import { useActionState } from "react";
import { inputClass } from "@/components/EventFields";
import type { FormState } from "@/lib/types";

export function RejectForm({ action }: { action: (prev: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  return (
    <form action={formAction} className="space-y-3">
      {state.message && <p className="text-sm font-medium text-red-700">{state.message}</p>}
      <label htmlFor="note" className="block text-sm font-medium text-slate-700">
        Reason (internal note)
      </label>
      <textarea id="note" name="note" rows={2} maxLength={1000} className={inputClass} placeholder="e.g. Duplicate, not in Sri Lanka, no official page" />
      <button type="submit" disabled={pending} className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
        {pending ? "Rejecting…" : "Reject submission"}
      </button>
    </form>
  );
}
