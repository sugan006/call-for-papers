export type EventFamily = "Research" | "Tech";
export type EventMode = "InPerson" | "Online" | "Hybrid";
export type DeadlineState = "None" | "Open" | "ClosingSoon" | "Closed";
export type OrganiserKind = "University" | "Institute" | "ProfessionalBody" | "Community" | "Company";

export interface EventListItem {
  slug: string;
  title: string;
  family: EventFamily;
  type: string;
  organiserName: string;
  organiserSlug: string;
  fields: string[];
  startDate: string;
  endDate: string | null;
  submissionDeadline: string | null;
  deadlineState: DeadlineState;
  daysLeft: number | null;
  mode: EventMode;
  city: string | null;
  publisher: string | null;
  isVerified: boolean;
  isFeatured: boolean;
}

export interface FieldItem {
  slug: string;
  name: string;
}

export interface EventTypeItem {
  slug: string;
  name: string;
  family: EventFamily;
}

export interface OrganiserSummary {
  slug: string;
  name: string;
  kind: OrganiserKind;
  city: string | null;
  websiteUrl: string | null;
}

export interface EventDetail {
  slug: string;
  title: string;
  summary: string | null;
  family: EventFamily;
  type: string;
  organiser: OrganiserSummary;
  fields: FieldItem[];
  startDate: string;
  endDate: string | null;
  submissionDeadline: string | null;
  notificationDate: string | null;
  cameraReadyDate: string | null;
  deadlineState: DeadlineState;
  daysLeft: number | null;
  mode: EventMode;
  city: string | null;
  venue: string | null;
  fee: string | null;
  publisher: string | null;
  officialUrl: string;
  isVerified: boolean;
  isPast: boolean;
  updatedAt: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

/** Filters for the event list, as plain strings so they can be cache keys and URL params. */
export interface EventSearch {
  q?: string;
  family?: string;
  type?: string;
  field?: string;
  organiser?: string;
  city?: string;
  mode?: string;
  openOnly?: boolean;
  includePast?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}
