import { deadlineText } from "@/lib/format";
import type { DeadlineState } from "@/lib/types";

const STYLES: Record<DeadlineState, string> = {
  ClosingSoon: "bg-amber-100 text-amber-900 ring-amber-300",
  Open: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Closed: "bg-slate-100 text-slate-600 ring-slate-200",
  None: "",
};

export function DeadlineBadge({ state, daysLeft }: { state: DeadlineState; daysLeft: number | null }) {
  const text = deadlineText(state, daysLeft);
  if (!text) return null;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[state]}`}>
      {text}
    </span>
  );
}
