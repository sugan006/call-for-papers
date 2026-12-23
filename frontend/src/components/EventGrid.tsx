import type { EventListItem } from "@/lib/types";
import { EventCard } from "./EventCard";

export function EventGrid({ events }: { events: EventListItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <li key={event.slug}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="h-56 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
      ))}
    </ul>
  );
}
