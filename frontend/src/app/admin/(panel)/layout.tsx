import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | CallForPapers.lk" },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/submissions", label: "Submissions" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/events/new", label: "New event" },
];

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <nav aria-label="Admin" className="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-teal-700">
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction}>
          <button type="submit" className="text-sm font-medium text-slate-500 hover:text-red-700">
            Log out
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
