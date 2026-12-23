import type { Metadata } from "next";
import { Suspense } from "react";
import { EventFilters } from "@/components/EventFilters";
import { EventGrid, EventGridSkeleton } from "@/components/EventGrid";
import { Pagination } from "@/components/Pagination";
import { getEventTypes, getEvents, getFields } from "@/lib/api";
import type { EventSearch } from "@/lib/types";

export const metadata: Metadata = {
  title: "Research conferences and tech events",
  description:
    "Search and filter research conferences, symposiums, workshops, hackathons and meetups in Sri Lanka by field, type, city and submission deadline.",
  alternates: { canonical: "/events" },
};

type RawParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.trim() !== "" ? v.trim() : undefined;
}

function parseSearch(raw: RawParams): EventSearch {
  const page = Number.parseInt(one(raw.page) ?? "1", 10);
  return {
    q: one(raw.q),
    family: one(raw.family),
    type: one(raw.type),
    field: one(raw.field),
    organiser: one(raw.organiser),
    city: one(raw.city),
    mode: one(raw.mode),
    openOnly: one(raw.openOnly) === "true",
    includePast: one(raw.includePast) === "true",
    sort: one(raw.sort),
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: 12,
  };
}

export default function EventsPage(props: PageProps<"/events">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Conferences and events</h1>
      <p className="mt-2 text-slate-600">Research conferences and tech events in Sri Lanka, with the deadlines that matter.</p>
      <div className="mt-6">
        <Suspense fallback={<EventGridSkeleton />}>
          <EventsBrowser searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function EventsBrowser({ searchParams }: { searchParams: Promise<RawParams> }) {
  const search = parseSearch(await searchParams);
  const [result, fields, types] = await Promise.all([getEvents(search), getFields(), getEventTypes()]);

  return (
    <>
      <EventFilters search={search} fields={fields} types={types} />
      <p className="mt-6 mb-4 text-sm text-slate-600" aria-live="polite">
        {result.totalCount === 0
          ? "No events match these filters."
          : `${result.totalCount} event${result.totalCount === 1 ? "" : "s"} found`}
      </p>
      {result.items.length > 0 ? (
        <EventGrid events={result.items} />
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          Try removing a filter, or tick &ldquo;Include past events&rdquo;.
        </div>
      )}
      <Pagination search={search} page={result.page} totalPages={result.totalPages} />
    </>
  );
}
