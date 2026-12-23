import type { Metadata } from "next";
import { getEventTypes, getFields } from "@/lib/api";
import { SubmitForm } from "./SubmitForm";

export const metadata: Metadata = {
  title: "Submit an event",
  description:
    "Organising a research conference, symposium, workshop, hackathon or meetup in Sri Lanka? Submit it to CallForPapers.lk for free.",
  alternates: { canonical: "/submit" },
};

export default async function SubmitPage() {
  const [fields, types] = await Promise.all([getFields(), getEventTypes()]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Submit an event</h1>
      <p className="mt-2 text-slate-600">
        Listing is free. We check each event against its official page before publishing, usually within a few days.
      </p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <SubmitForm fields={fields} types={types} />
      </div>
    </div>
  );
}
