import { cacheLife, cacheTag } from "next/cache";
import type {
  EventDetail,
  EventListItem,
  EventSearch,
  EventTypeItem,
  FieldItem,
  OrganiserSummary,
  PagedResult,
} from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:5054";

async function apiGet<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API request failed (${res.status}): ${path}`);
  return (await res.json()) as T;
}

export function toQueryString(search: EventSearch): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || value === null || value === "" || value === false) continue;
    params.set(key, String(value));
  }
  return params.toString();
}

/** Event list. Cached for a few minutes so deadlines and new events show up quickly. */
export async function getEvents(search: EventSearch): Promise<PagedResult<EventListItem>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("events");
  const result = await apiGet<PagedResult<EventListItem>>(`/api/events?${toQueryString(search)}`);
  return result ?? { items: [], page: 1, pageSize: search.pageSize ?? 12, totalCount: 0, totalPages: 0 };
}

export async function getEvent(slug: string): Promise<EventDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("events", `event-${slug}`);
  return apiGet<EventDetail>(`/api/events/${encodeURIComponent(slug)}`);
}

export async function getFields(): Promise<FieldItem[]> {
  "use cache";
  cacheLife("hours");
  return (await apiGet<FieldItem[]>("/api/fields")) ?? [];
}

export async function getEventTypes(): Promise<EventTypeItem[]> {
  "use cache";
  cacheLife("hours");
  return (await apiGet<EventTypeItem[]>("/api/event-types")) ?? [];
}

export async function getOrganisers(): Promise<OrganiserSummary[]> {
  "use cache";
  cacheLife("hours");
  return (await apiGet<OrganiserSummary[]>("/api/organisers")) ?? [];
}
