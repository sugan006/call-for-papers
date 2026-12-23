import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminEventForm } from "@/components/admin/AdminEventForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminGet } from "@/lib/adminApi";
import { getEventTypes, getFields } from "@/lib/api";
import type { AdminEvent } from "@/lib/types";
import { saveEventAction } from "../../../actions";

export const metadata = { title: "Edit event" };

export default function EditEventPage(props: PageProps<"/admin/events/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100" />}>
      <Editor params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Editor({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const created = (await searchParams).created === "1";

  const [ev, fields, types] = await Promise.all([adminGet<AdminEvent>(`/api/admin/events/${id}`), getFields(), getEventTypes()]);
  if (!ev) notFound();

  return (
    <>
      <Link href="/admin/events" className="text-sm font-medium text-teal-700 hover:underline">
        ← Events
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{ev.event.title}</h1>
        <StatusBadge status={ev.status} />
        {ev.status !== "Draft" && (
          <Link href={`/events/${ev.slug}`} target="_blank" className="text-sm font-medium text-teal-700 underline">
            View on site ↗
          </Link>
        )}
      </div>
      {created && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">Event created.</p>}

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <AdminEventForm
          action={saveEventAction.bind(null, ev.id)}
          fields={fields}
          types={types}
          defaults={ev.event}
          status={ev.status}
          isVerified={ev.isVerified}
          submitLabel="Save changes"
        />
      </div>
    </>
  );
}
