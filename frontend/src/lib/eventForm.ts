import type { AdminEventInput, EventInput, EventMode, EventStatus, FormState, OrganiserKind } from "./types";

export const MODES: { value: EventMode; label: string }[] = [
  { value: "InPerson", label: "In person" },
  { value: "Online", label: "Online" },
  { value: "Hybrid", label: "Hybrid" },
];

export const ORGANISER_KINDS: { value: OrganiserKind; label: string }[] = [
  { value: "University", label: "University" },
  { value: "Institute", label: "Research institute" },
  { value: "ProfessionalBody", label: "Professional body" },
  { value: "Community", label: "Community or club" },
  { value: "Company", label: "Company" },
];

export const STATUSES: { value: EventStatus; label: string }[] = [
  { value: "Published", label: "Published (visible)" },
  { value: "Draft", label: "Draft (hidden)" },
  { value: "Archived", label: "Archived" },
];

function text(fd: FormData, key: string): string | undefined {
  const value = fd.get(key);
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

/** Reads the shared event fields from a form. Empty inputs are left out so the API sees them as missing. */
export function formToEventInput(fd: FormData): EventInput {
  return {
    title: text(fd, "title") ?? "",
    summary: text(fd, "summary"),
    eventTypeSlug: text(fd, "eventTypeSlug") ?? "",
    fieldSlugs: fd.getAll("fieldSlugs").map(String),
    organiserName: text(fd, "organiserName") ?? "",
    organiserWebsite: text(fd, "organiserWebsite"),
    organiserKind: text(fd, "organiserKind") as OrganiserKind | undefined,
    mode: (text(fd, "mode") as EventMode | undefined) ?? "InPerson",
    city: text(fd, "city"),
    venue: text(fd, "venue"),
    startDate: text(fd, "startDate"),
    endDate: text(fd, "endDate"),
    submissionDeadline: text(fd, "submissionDeadline"),
    notificationDate: text(fd, "notificationDate"),
    cameraReadyDate: text(fd, "cameraReadyDate"),
    fee: text(fd, "fee"),
    publisher: text(fd, "publisher"),
    officialUrl: text(fd, "officialUrl") ?? "",
  };
}

export function formToAdminEventInput(fd: FormData): AdminEventInput {
  return {
    ...formToEventInput(fd),
    status: (text(fd, "status") as EventStatus | undefined) ?? "Draft",
    isVerified: fd.get("isVerified") === "on",
  };
}

/**
 * Turns an API error response into form state. Validation keys arrive as "Title", "FieldSlugs"
 * or "$.startDate"; they become the form's field names ("title", "fieldSlugs", "startDate").
 */
export async function errorStateFrom(res: Response): Promise<FormState> {
  if (res.status === 429) return { message: "Too many attempts. Please wait a while and try again." };
  if (res.status === 401 || res.status === 403) return { message: "Your session has expired. Please log in again." };

  let body: { title?: string; errors?: Record<string, string[]> } = {};
  try {
    body = await res.json();
  } catch {
    // Not JSON: fall through to a general message.
  }

  if (body.errors) {
    const errors: Record<string, string> = {};
    for (const [rawKey, messages] of Object.entries(body.errors)) {
      const key = rawKey.replace(/^\$\./, "").replace(/\[\d+\]$/, "");
      const field = key.charAt(0).toLowerCase() + key.slice(1);
      errors[field || "form"] = messages[0] ?? "Invalid value.";
    }
    return { message: "Please fix the highlighted fields.", errors };
  }

  return { message: body.title ?? `Something went wrong (${res.status}). Please try again.` };
}
