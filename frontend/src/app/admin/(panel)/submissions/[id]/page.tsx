import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminEventForm } from "@/components/admin/AdminEventForm";
import { RejectForm } from "@/components/admin/RejectForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminGet } from "@/lib/adminApi";
import { getEventTypes, getFields } from "@/lib/api";
import type { SubmissionDetail } from "@/lib/types";
import { approveSubmissionAction, rejectSubmissionAction } from "../../../actions";

export const metadata = { title: "Review submission" };

export default function SubmissionPage(props: PageProps<"/admin/submissions/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100" />}>
      <Review params={props.params} />
    </Suspense>
  );
}

async function Review({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [submission, fields, types] = await Promise.all([
    adminGet<SubmissionDetail>(`/api/admin/submissions/${id}`),
    getFields(),
    getEventTypes(),
  ]);
  if (!submission) notFound();

  const received = new Date(submission.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <Link href="/admin/submissions" className="text-sm font-medium text-teal-700 hover:underline">
        ← Submissions
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{submission.event.title}</h1>
        <StatusBadge status={submission.status} />
      </div>

      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-sm">
        <p>
          Submitted by <strong>{submission.submitterName}</strong> ({submission.submitterEmail}) on {received}
        </p>
        {submission.notesForAdmin && <p className="mt-2 text-slate-700">Note: {submission.notesForAdmin}</p>}
        <p className="mt-2">
          Official page:{" "}
          <a href={submission.event.officialUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-teal-700 underline">
            {submission.event.officialUrl}
          </a>{" "}
          — check every detail against it before approving.
        </p>
        {submission.reviewNote && <p className="mt-2 text-slate-700">Review note: {submission.reviewNote}</p>}
        {submission.eventId && (
          <Link href={`/admin/events/${submission.eventId}`} className="mt-2 inline-block font-medium text-teal-700 underline">
            Open the created event
          </Link>
        )}
      </section>

      {submission.status === "Pending" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-1 text-lg font-semibold">Check, correct and approve</h2>
            <p className="mb-6 text-sm text-slate-600">
              Rewrite the description in your own words. Approving creates the event with these details.
            </p>
            <AdminEventForm
              action={approveSubmissionAction.bind(null, submission.id)}
              fields={fields}
              types={types}
              defaults={submission.event}
              status="Published"
              submitLabel="Approve and create event"
            />
          </section>
          <aside className="h-fit rounded-xl border border-red-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold">Reject</h2>
            <RejectForm action={rejectSubmissionAction.bind(null, submission.id)} />
          </aside>
        </div>
      )}
    </>
  );
}
