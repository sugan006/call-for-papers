import Form from "next/form";
import Link from "next/link";
import type { EventSearch, EventTypeItem, FieldItem } from "@/lib/types";

const selectClass =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";

export function EventFilters({
  search,
  fields,
  types,
}: {
  search: EventSearch;
  fields: FieldItem[];
  types: EventTypeItem[];
}) {
  const research = types.filter((t) => t.family === "Research");
  const tech = types.filter((t) => t.family === "Tech");

  return (
    <Form
      action="/events"
      key={JSON.stringify(search)}
      className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="sm:col-span-2 lg:col-span-4">
        <label htmlFor="filter-q" className="mb-1 block text-xs font-semibold text-slate-600">
          Search
        </label>
        <input id="filter-q" name="q" defaultValue={search.q ?? ""} placeholder="Title, organiser or keyword" className={selectClass} />
      </div>

      <div>
        <label htmlFor="filter-family" className="mb-1 block text-xs font-semibold text-slate-600">
          Kind
        </label>
        <select id="filter-family" name="family" defaultValue={search.family ?? ""} className={selectClass}>
          <option value="">Research and tech</option>
          <option value="Research">Research</option>
          <option value="Tech">Tech</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-type" className="mb-1 block text-xs font-semibold text-slate-600">
          Event type
        </label>
        <select id="filter-type" name="type" defaultValue={search.type ?? ""} className={selectClass}>
          <option value="">Any type</option>
          <optgroup label="Research">
            {research.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Tech">
            {tech.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      <div>
        <label htmlFor="filter-field" className="mb-1 block text-xs font-semibold text-slate-600">
          Field
        </label>
        <select id="filter-field" name="field" defaultValue={search.field ?? ""} className={selectClass}>
          <option value="">Any field</option>
          {fields.map((f) => (
            <option key={f.slug} value={f.slug}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-mode" className="mb-1 block text-xs font-semibold text-slate-600">
          Format
        </label>
        <select id="filter-mode" name="mode" defaultValue={search.mode ?? ""} className={selectClass}>
          <option value="">Any format</option>
          <option value="InPerson">In person</option>
          <option value="Online">Online</option>
          <option value="Hybrid">Hybrid</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-city" className="mb-1 block text-xs font-semibold text-slate-600">
          City
        </label>
        <input id="filter-city" name="city" defaultValue={search.city ?? ""} placeholder="e.g. Colombo" className={selectClass} />
      </div>

      <div>
        <label htmlFor="filter-sort" className="mb-1 block text-xs font-semibold text-slate-600">
          Sort by
        </label>
        <select id="filter-sort" name="sort" defaultValue={search.sort ?? "deadline"} className={selectClass}>
          <option value="deadline">Deadline (soonest first)</option>
          <option value="date">Event date</option>
          <option value="newest">Recently added</option>
        </select>
      </div>

      <fieldset className="flex flex-col justify-end gap-1.5 text-sm text-slate-700 lg:col-span-2">
        <legend className="sr-only">Options</legend>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="openOnly" value="true" defaultChecked={search.openOnly} className="size-4 accent-teal-700" />
          Only open calls for papers
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="includePast" value="true" defaultChecked={search.includePast} className="size-4 accent-teal-700" />
          Include past events
        </label>
      </fieldset>

      <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-4">
        <button type="submit" className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800">
          Apply filters
        </button>
        <Link href="/events" className="text-sm font-medium text-slate-600 hover:text-teal-700">
          Clear all
        </Link>
      </div>
    </Form>
  );
}
