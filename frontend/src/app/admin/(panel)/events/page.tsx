import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { inputClass } from "@/components/EventFields";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminGet } from "@/lib/adminApi";
import { formatDate } from "@/lib/format";
import type { AdminEventListItem } from "@/lib/types";

export const metadata = { title: "Events" };

const STATUSES = ["Published", "Draft", "Archived"];

export default function AdminEventsPage(props: PageProps<"/admin/events">) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Events</h1>
        <Link href="/admin/events/new" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
          New event
        </Link>
      </div>
      <Suspense fallback={<div className="mt-6 h-60 animate-pulse rounded-xl bg-slate-100" />}>
        <EventList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function EventList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q : "";
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  const items = (await adminGet<AdminEventListItem[]>(`/api/admin/events?${params}`)) ?? [];

  return (
    <>
      <Form action="/admin/events" className="mt-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search title or organiser" className={`${inputClass} max-w-xs`} />
        <select name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-44`}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-teal-600">
          Filter
        </button>
      </Form>

      {items.length === 0 ? (
        <p className="mt-6 text-slate-600">No events found.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Starts</th>
                <th className="px-4 py-3 font-semibold">Deadline</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Verified</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/admin/events/${e.id}`} className="font-medium text-teal-800 hover:underline">
                      {e.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {e.type} · {e.organiserName}
                    </p>
                  </td>
                  <td className="px-4 py-3">{formatDate(e.startDate)}</td>
                  <td className="px-4 py-3">{e.submissionDeadline ? formatDate(e.submissionDeadline) : "–"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="px-4 py-3">{e.isVerified ? "✓" : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
