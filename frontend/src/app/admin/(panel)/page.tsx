import Link from "next/link";
import { Suspense } from "react";
import { adminGet } from "@/lib/adminApi";
import type { AdminDashboard } from "@/lib/types";

export default function AdminDashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<div className="mt-6 h-28 animate-pulse rounded-xl bg-slate-100" />}>
        <Stats />
      </Suspense>
    </>
  );
}

async function Stats() {
  const d = await adminGet<AdminDashboard>("/api/admin/dashboard");
  if (!d) return null;

  const cards = [
    { label: "Submissions to review", value: d.pendingSubmissions, href: "/admin/submissions", highlight: d.pendingSubmissions > 0 },
    { label: "Upcoming published events", value: d.publishedUpcoming, href: "/admin/events?status=Published" },
    { label: "Drafts", value: d.drafts, href: "/admin/events?status=Draft" },
    { label: "Published but not verified", value: d.unverified, href: "/admin/events?status=Published", highlight: d.unverified > 0 },
  ];

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <li key={c.label}>
          <Link
            href={c.href}
            className={`block rounded-xl border bg-white p-5 hover:border-teal-500 ${c.highlight ? "border-amber-300" : "border-slate-200"}`}
          >
            <p className="text-3xl font-bold">{c.value}</p>
            <p className="mt-1 text-sm text-slate-600">{c.label}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
