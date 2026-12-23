"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { EventFields, FieldError, Label, inputClass } from "@/components/EventFields";
import { errorStateFrom, formToEventInput } from "@/lib/eventForm";
import type { EventTypeItem, FieldItem, FormState } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5054";

/**
 * Posts straight from the browser to the API, so the API's per-IP rate limit
 * counts each visitor separately.
 */
export function SubmitForm({ fields, types }: { fields: FieldItem[]; types: EventTypeItem[] }) {
  const [state, setState] = useState<FormState>({});
  const [pending, setPending] = useState(false);
  const [formKey, setFormKey] = useState(0);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      ...formToEventInput(fd),
      submitterName: String(fd.get("submitterName") ?? "").trim(),
      submitterEmail: String(fd.get("submitterEmail") ?? "").trim(),
      notesForAdmin: String(fd.get("notesForAdmin") ?? "").trim() || undefined,
      website: String(fd.get("website") ?? ""),
    };

    setPending(true);
    try {
      const res = await fetch(`${API_URL}/api/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = (await res.json()) as { message: string };
        setState({ ok: true, message: data.message });
        setFormKey((k) => k + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setState(await errorStateFrom(res));
      }
    } catch {
      setState({ message: "We could not reach the server. It may be waking up; please try again in a moment." });
    } finally {
      setPending(false);
    }
  }

  if (state.ok) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <h2 className="text-lg font-semibold text-emerald-900">Thank you for submitting an event</h2>
        <p className="mt-2 text-emerald-900">{state.message}</p>
        <div className="mt-4 flex gap-4 text-sm font-semibold">
          <button type="button" onClick={() => setState({})} className="text-teal-800 underline">
            Submit another event
          </button>
          <Link href="/events" className="text-teal-800 underline">
            Browse events
          </Link>
        </div>
      </div>
    );
  }

  const errors = state.errors ?? {};

  return (
    <form key={formKey} onSubmit={onSubmit} noValidate={false} className="space-y-8">
      {state.message && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
          {state.message}
        </div>
      )}

      <EventFields fields={fields} types={types} errors={errors} />

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">About you</legend>
        <p className="text-sm text-slate-600">Only used if we need to check a detail. Never shown on the site.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="submitterName" required>
              Your name
            </Label>
            <input id="submitterName" name="submitterName" required className={inputClass} aria-invalid={errors.submitterName ? true : undefined} />
            <FieldError id="submitterName-error" message={errors.submitterName} />
          </div>
          <div>
            <Label htmlFor="submitterEmail" required>
              Your email
            </Label>
            <input id="submitterEmail" name="submitterEmail" type="email" required className={inputClass} aria-invalid={errors.submitterEmail ? true : undefined} />
            <FieldError id="submitterEmail-error" message={errors.submitterEmail} />
          </div>
        </div>
        <div>
          <Label htmlFor="notesForAdmin">Anything we should know?</Label>
          <textarea id="notesForAdmin" name="notesForAdmin" rows={2} maxLength={1000} className={inputClass} />
        </div>
      </fieldset>

      {/* Honeypot: hidden from people and screen readers, so only bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Submit event for review"}
        </button>
        <p className="text-sm text-slate-500">We check every event before it goes live.</p>
      </div>
    </form>
  );
}
