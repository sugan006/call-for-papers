import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          CallForPapers.lk lists research conferences and tech events in Sri Lanka. Always confirm dates on the
          organiser&apos;s official page.
        </p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/events" className="hover:text-teal-700">
            Events
          </Link>
        </nav>
      </div>
    </footer>
  );
}
