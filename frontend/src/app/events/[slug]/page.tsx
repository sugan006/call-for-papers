import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeadlineBadge } from "@/components/DeadlineBadge";
import { getEvent } from "@/lib/api";
import { formatDate, formatDateRange, googleCalendarUrl, modeLabel } from "@/lib/format";
import type { EventDetail } from "@/lib/types";

export async function generateMetadata(props: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event not found" };

  const when = formatDateRange(event.startDate, event.endDate);
  const description =
    event.summary ??
    `${event.type} by ${event.organiser.name}, ${when}${event.city ? `, ${event.city}` : ""}.` +
      (event.submissionDeadline ? ` Submission deadline ${formatDate(event.submissionDeadline)}.` : "");

  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: { title: event.title, description, type: "article" },
  };
}

export default function EventPage(props: PageProps<"/events/[slug]">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/events" className="text-sm font-medium text-teal-700 hover:underline">
        ← All events
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-xl bg-slate-100" aria-hidden="true" />}>
        <EventDetails params={props.params} />
      </Suspense>
    </div>
  );
}

async function EventDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const location = [event.venue, event.city].filter(Boolean).join(", ") || modeLabel(event.mode);
  const calendarUrl = googleCalendarUrl(
    event.title,
    event.startDate,
    event.endDate,
    `${event.type} by ${event.organiser.name}. Details: ${event.officialUrl}`,
    location,
  );

  const keyDates: [string, string | null][] = [
    ["Submission deadline", event.submissionDeadline],
    ["Notification of acceptance", event.notificationDate],
    ["Camera-ready due", event.cameraReadyDate],
  ];

  const details: [string, string | null][] = [
    ["Organiser", event.organiser.name],
    ["Event type", event.type],
    ["Format", modeLabel(event.mode)],
    ["Venue", event.venue],
    ["City", event.city],
    ["Registration fee", event.fee],
    ["Proceedings", event.publisher],
  ];

  return (
    <article className="mt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(event) }} />

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{event.family}</span>
        {event.isVerified && <span className="text-xs font-medium text-teal-700">✓ Verified against the official page</span>}
        {event.isPast && <span className="rounded-md bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">Past event</span>}
      </div>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{event.title}</h1>
      <p className="mt-2 text-lg text-slate-600">
        {formatDateRange(event.startDate, event.endDate)} · {location}
      </p>

      <div className="mt-4">
        <DeadlineBadge state={event.deadlineState} daysLeft={event.daysLeft} />
      </div>

      {event.summary && <p className="mt-6 leading-relaxed text-slate-700">{event.summary}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={event.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
        >
          Official event page ↗
        </a>
        {!event.isPast && (
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-700"
          >
            Add to Google Calendar
          </a>
        )}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Key dates</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Event dates" value={formatDateRange(event.startDate, event.endDate)} />
            {keyDates
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <Row key={label} label={label} value={formatDate(value!)} />
              ))}
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {details
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <Row key={label} label={label} value={value!} />
              ))}
          </dl>
          {event.fields.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {event.fields.map((f) => (
                <li key={f.slug}>
                  <Link
                    href={`/events?field=${f.slug}`}
                    className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-8 text-sm text-slate-500">
        More events by{" "}
        <Link href={`/events?organiser=${event.organiser.slug}&includePast=true`} className="font-medium text-teal-700 hover:underline">
          {event.organiser.name}
        </Link>
        . Dates can change, so always confirm on the official page.
      </p>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{value}</dd>
    </div>
  );
}

/** schema.org Event data so search engines can show event details. */
function jsonLd(event: EventDetail): string {
  const attendance = {
    InPerson: "https://schema.org/OfflineEventAttendanceMode",
    Online: "https://schema.org/OnlineEventAttendanceMode",
    Hybrid: "https://schema.org/MixedEventAttendanceMode",
  }[event.mode];

  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.summary ?? undefined,
    startDate: event.startDate,
    endDate: event.endDate ?? event.startDate,
    eventAttendanceMode: attendance,
    eventStatus: "https://schema.org/EventScheduled",
    location:
      event.mode === "Online"
        ? { "@type": "VirtualLocation", url: event.officialUrl }
        : {
            "@type": "Place",
            name: event.venue ?? event.city ?? "Sri Lanka",
            address: { "@type": "PostalAddress", addressLocality: event.city ?? undefined, addressCountry: "LK" },
          },
    organizer: { "@type": "Organization", name: event.organiser.name, url: event.organiser.websiteUrl ?? undefined },
    url: event.officialUrl,
  };

  return JSON.stringify(data).replace(/</g, "\\u003c");
}
