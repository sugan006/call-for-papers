import type { DeadlineState, EventMode } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO date (yyyy-mm-dd) without time-zone conversion: "19 Feb 2027". */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "19 Feb 2027", "19–20 Feb 2027", "30 Jan – 2 Feb 2027" or across years. */
export function formatDateRange(start: string, end: string | null): string {
  if (!end || end === start) return formatDate(start);
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  if (sy === ey && sm === em) return `${sd}–${ed} ${MONTHS[em - 1]} ${ey}`;
  if (sy === ey) return `${sd} ${MONTHS[sm - 1]} – ${ed} ${MONTHS[em - 1]} ${ey}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function modeLabel(mode: EventMode): string {
  return mode === "InPerson" ? "In person" : mode;
}

export function deadlineText(state: DeadlineState, daysLeft: number | null): string | null {
  switch (state) {
    case "ClosingSoon":
      if (daysLeft === 0) return "Submissions close today";
      return `Closes in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;
    case "Open":
      return `${daysLeft} days left to submit`;
    case "Closed":
      return "Submissions closed";
    default:
      return null;
  }
}

/** Google Calendar "add event" link for an all-day event (end date is exclusive). */
export function googleCalendarUrl(title: string, start: string, end: string | null, details: string, location: string): string {
  const compact = (iso: string) => iso.replaceAll("-", "");
  const last = end ?? start;
  const [y, m, d] = last.split("-").map(Number);
  const dayAfter = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compact(start)}/${compact(dayAfter)}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
