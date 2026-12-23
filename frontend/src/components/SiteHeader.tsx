import Link from "next/link";

const NAV = [
  { href: "/events", label: "All events" },
  { href: "/events?family=Research", label: "Research" },
  { href: "/events?family=Tech", label: "Tech events" },
  { href: "/events?openOnly=true", label: "Open calls" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
          CallForPapers<span className="text-teal-700">.lk</span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-600">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-teal-700">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
