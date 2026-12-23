import Link from "next/link";
import { formatDate, formatDateRange, modeLabel } from "@/lib/format";
import type { EventListItem } from "@/lib/types";
import { DeadlineBadge } from "./DeadlineBadge";

export function EventCard({ event }: { event: EventListItem }) {
  const familyStyle =
    event.family === "Research" ? "bg-indigo-50 text-indigo-800" : "bg-teal-50 text-teal-800";

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${familyStyle}`}>{event.type}</span>
        {event.isVerified && (
          <span className="text-xs font-medium text-teal-700" title="Checked against the official page">
            ✓ Verified
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold leading-snug text-slate-900">
        <Link href={`/events/${event.slug}`} className="hover:text-teal-700">
          {event.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-slate-600">{event.organiserName}</p>

      <dl className="mt-4 space-y-1 text-sm text-slate-700">
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-slate-500">When</dt>
          <dd>{formatDateRange(event.startDate, event.endDate)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-20 shrink-0 text-slate-500">Where</dt>
          <dd>{[event.city, modeLabel(event.mode)].filter(Boolean).join(" · ")}</dd>
        </div>
        {event.submissionDeadline && (
          <div className="flex gap-2">
            <dt className="w-20 shrink-0 text-slate-500">Deadline</dt>
            <dd>{formatDate(event.submissionDeadline)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-auto pt-4">
        <DeadlineBadge state={event.deadlineState} daysLeft={event.daysLeft} />
        {event.fields.length > 0 && <p className="mt-3 text-xs text-slate-500">{event.fields.join(" · ")}</p>}
      </div>
    </article>
  );
}
