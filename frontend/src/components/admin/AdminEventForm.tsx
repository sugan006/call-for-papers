"use client";

import { useActionState } from "react";
import { EventFields, Label, inputClass } from "@/components/EventFields";
import { STATUSES } from "@/lib/eventForm";
import type { EventInput, EventStatus, EventTypeItem, FieldItem, FormState } from "@/lib/types";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: FieldItem[];
  types: EventTypeItem[];
  defaults?: Partial<EventInput>;
  status?: EventStatus;
  isVerified?: boolean;
  submitLabel: string;
};

export function AdminEventForm({ action, fields, types, defaults, status = "Draft", isVerified = false, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-8">
      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`rounded-lg p-3 text-sm font-medium ${state.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}
        >
          {state.message}
        </p>
      )}

      <EventFields fields={fields} types={types} defaults={defaults} errors={state.errors} />

      <fieldset className="space-y-4 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
        <legend className="px-1 text-lg font-semibold">Publishing</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="status">Status</Label>
            <select id="status" name="status" defaultValue={status} className={inputClass}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
            <input type="checkbox" name="isVerified" defaultChecked={isVerified} className="size-4 accent-teal-700" />
            Verified against the official page
          </label>
        </div>
      </fieldset>

      <button type="submit" disabled={pending} className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
