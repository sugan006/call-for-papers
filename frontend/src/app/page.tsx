import Link from "next/link";
import { EventGrid } from "@/components/EventGrid";
import { SearchBox } from "@/components/SearchBox";
import { getEvents, getFields } from "@/lib/api";

export default async function HomePage() {
  const [closingSoon, techEvents, fields] = await Promise.all([
    getEvents({ openOnly: true, sort: "deadline", pageSize: 6 }),
    getEvents({ family: "Tech", sort: "date", pageSize: 3 }),
    getFields(),
  ]);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Every research conference and tech event in Sri Lanka, in one place
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Submission deadlines, fields, venues and official links for conferences, symposiums, hackathons and
            meetups, so you never miss a call for papers.
          </p>
          <div className="mt-8">
            <SearchBox />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Link href="/events?openOnly=true" className="rounded-full bg-teal-50 px-3 py-1 font-medium text-teal-800 hover:bg-teal-100">
              Open calls for papers
            </Link>
            <Link href="/events?family=Research" className="rounded-full bg-indigo-50 px-3 py-1 font-medium text-indigo-800 hover:bg-indigo-100">
              Research conferences
            </Link>
            <Link href="/events?family=Tech" className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 hover:bg-slate-200">
              Tech events
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12">
        <section aria-labelledby="closing-soon">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 id="closing-soon" className="text-2xl font-bold tracking-tight">
              Deadlines coming up
            </h2>
            <Link href="/events?openOnly=true" className="text-sm font-semibold text-teal-700 hover:underline">
              All open calls →
            </Link>
          </div>
          {closingSoon.items.length > 0 ? (
            <EventGrid events={closingSoon.items} />
          ) : (
            <p className="text-slate-600">No open calls right now. Check back soon.</p>
          )}
        </section>

        {techEvents.items.length > 0 && (
          <section aria-labelledby="tech-events">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 id="tech-events" className="text-2xl font-bold tracking-tight">
                Upcoming tech events
              </h2>
              <Link href="/events?family=Tech&sort=date" className="text-sm font-semibold text-teal-700 hover:underline">
                All tech events →
              </Link>
            </div>
            <EventGrid events={techEvents.items} />
          </section>
        )}

        <section aria-labelledby="by-field">
          <h2 id="by-field" className="mb-5 text-2xl font-bold tracking-tight">
            Browse by field
          </h2>
          <ul className="flex flex-wrap gap-2">
            {fields.map((field) => (
              <li key={field.slug}>
                <Link
                  href={`/events?field=${field.slug}`}
                  className="inline-block rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-teal-500 hover:text-teal-700"
                >
                  {field.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
