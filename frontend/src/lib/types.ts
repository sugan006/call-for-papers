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

export type EventStatus = "Draft" | "Published" | "Archived";
export type SubmissionStatus = "Pending" | "Approved" | "Rejected";

/** Event details as sent to and from the API forms. Empty values are left out. */
export interface EventInput {
  title: string;
  summary?: string | null;
  eventTypeSlug: string;
  fieldSlugs: string[];
  organiserName: string;
  organiserWebsite?: string | null;
  organiserKind?: OrganiserKind | null;
  mode: EventMode;
  city?: string | null;
  venue?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  submissionDeadline?: string | null;
  notificationDate?: string | null;
  cameraReadyDate?: string | null;
  fee?: string | null;
  publisher?: string | null;
  officialUrl: string;
}

export interface AdminEventInput extends EventInput {
  status: EventStatus;
  isVerified: boolean;
}

export interface AdminDashboard {
  pendingSubmissions: number;
  publishedUpcoming: number;
  drafts: number;
  unverified: number;
}

export interface AdminEventListItem {
  id: number;
  slug: string;
  title: string;
  organiserName: string;
  type: string;
  startDate: string;
  submissionDeadline: string | null;
  status: EventStatus;
  isVerified: boolean;
  updatedAt: string;
}

export interface AdminEvent {
  id: number;
  slug: string;
  status: EventStatus;
  isVerified: boolean;
  verifiedAt: string | null;
  organiserSlug: string;
  createdAt: string;
  updatedAt: string;
  event: EventInput;
}

export interface SubmissionListItem {
  id: number;
  title: string;
  organiserName: string;
  startDate: string;
  submitterName: string;
  submitterEmail: string;
  status: SubmissionStatus;
  createdAt: string;
}

export interface SubmissionDetail {
  id: number;
  status: SubmissionStatus;
  submitterName: string;
  submitterEmail: string;
  notesForAdmin: string | null;
  reviewNote: string | null;
  eventId: number | null;
  createdAt: string;
  reviewedAt: string | null;
  event: EventInput;
}

/** Result of a form submission handled by a Server Action or a client fetch. */
export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
}
