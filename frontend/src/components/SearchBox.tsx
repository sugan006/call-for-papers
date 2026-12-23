import Form from "next/form";

export function SearchBox({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form action="/events" className="flex w-full max-w-xl gap-2" role="search">
      <label htmlFor="q" className="sr-only">
        Search events
      </label>
      <input
        id="q"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search conferences, universities, meetups…"
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
      />
      <button type="submit" className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
        Search
      </button>
    </Form>
  );
}
