const STYLES: Record<string, string> = {
  Published: "bg-emerald-100 text-emerald-800",
  Draft: "bg-slate-200 text-slate-700",
  Archived: "bg-slate-100 text-slate-500",
  Pending: "bg-amber-100 text-amber-900",
  Approved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${STYLES[status] ?? "bg-slate-100"}`}>{status}</span>;
}
