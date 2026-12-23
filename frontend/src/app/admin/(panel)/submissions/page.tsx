import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminGet } from "@/lib/adminApi";
import { formatDate } from "@/lib/format";
import type { SubmissionListItem } from "@/lib/types";

export const metadata = { title: "Submissions" };

const TABS = ["Pending", "Approved", "Rejected"] as const;

export default function SubmissionsPage(props: PageProps<"/admin/submissions">) {
  return (
    <>
      <h1 className="text-2xl font-bold">Submissions</h1>
      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-xl bg-slate-100" />}>
        <SubmissionList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function SubmissionList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const status = TABS.find((t) => t === sp.status) ?? "Pending";
  const items = (await adminGet<SubmissionListItem[]>(`/api/admin/submissions?status=${status}`)) ?? [];

  return (
    <>
      {sp.rejected && <p className="mt-4 rounded-lg bg-slate-100 p-3 text-sm">Submission rejected.</p>}
      <nav className="mt-4 flex gap-2" aria-label="Status">
        {TABS.map((t) => (
          <Link
            key={t}
            href={`/admin/submissions?status=${t}`}
            className={`rounded-full px-3 py-1 text-sm font-medium ${t === status ? "bg-teal-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}
          >
            {t}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="mt-6 text-slate-600">No {status.toLowerCase()} submissions.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Starts</th>
                <th className="px-4 py-3 font-semibold">Submitted by</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Link href={`/admin/submissions/${s.id}`} className="font-medium text-teal-800 hover:underline">
                      {s.title}
                    </Link>
                    <p className="text-xs text-slate-500">{s.organiserName}</p>
                  </td>
                  <td className="px-4 py-3">{formatDate(s.startDate)}</td>
                  <td className="px-4 py-3">
                    {s.submitterName}
                    <p className="text-xs text-slate-500">{s.submitterEmail}</p>
                  </td>
                  <td className="px-4 py-3">{formatDate(s.createdAt.slice(0, 10))}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
