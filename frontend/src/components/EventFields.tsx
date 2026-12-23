import type { ReactNode } from "react";
import { MODES, ORGANISER_KINDS } from "@/lib/eventForm";
import type { EventInput, EventTypeItem, FieldItem } from "@/lib/types";

export const inputClass =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 aria-[invalid=true]:border-red-500";

export function FieldError({ message, id }: { message?: string; id: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export function Label({ htmlFor, children, required }: { htmlFor: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
      {children}
      {required && <span className="text-red-600"> *</span>}
    </label>
  );
}

type Props = {
  fields: FieldItem[];
  types: EventTypeItem[];
  defaults?: Partial<EventInput>;
  errors?: Record<string, string>;
};

/** The event detail inputs shared by the public submit form and the admin editor. */
export function EventFields({ fields, types, defaults = {}, errors = {} }: Props) {
  const text = (name: keyof EventInput, label: string, opts: { required?: boolean; type?: string; placeholder?: string; hint?: string } = {}) => (
    <div>
      <Label htmlFor={name} required={opts.required}>
        {label}
      </Label>
      <input
        id={name}
        name={name}
        type={opts.type ?? "text"}
        required={opts.required}
        placeholder={opts.placeholder}
        defaultValue={(defaults[name] as string | null | undefined) ?? ""}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className={inputClass}
      />
      {opts.hint && <p className="mt-1 text-xs text-slate-500">{opts.hint}</p>}
      <FieldError id={`${name}-error`} message={errors[name]} />
    </div>
  );

  const research = types.filter((t) => t.family === "Research");
  const tech = types.filter((t) => t.family === "Tech");

  return (
    <div className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">The event</legend>
        {text("title", "Event name", { required: true, placeholder: "e.g. International Research Conference on Computing 2027" })}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="eventTypeSlug" required>
              Event type
            </Label>
            <select
              id="eventTypeSlug"
              name="eventTypeSlug"
              required
              defaultValue={defaults.eventTypeSlug ?? ""}
              aria-invalid={errors.eventTypeSlug ? true : undefined}
              className={inputClass}
            >
              <option value="" disabled>
                Choose a type
              </option>
              <optgroup label="Research">
                {research.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Tech">
                {tech.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <FieldError id="eventTypeSlug-error" message={errors.eventTypeSlug} />
          </div>
          {text("officialUrl", "Official event page", { required: true, type: "url", placeholder: "https://" })}
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Fields <span className="text-red-600">*</span> <span className="font-normal text-slate-500">(1 to 5)</span>
          </span>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => (
              <label key={f.slug} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="fieldSlugs"
                  value={f.slug}
                  defaultChecked={defaults.fieldSlugs?.includes(f.slug)}
                  className="size-4 accent-teal-700"
                />
                {f.name}
              </label>
            ))}
          </div>
          <FieldError id="fieldSlugs-error" message={errors.fieldSlugs} />
        </div>

        <div>
          <Label htmlFor="summary">Short description</Label>
          <textarea
            id="summary"
            name="summary"
            rows={4}
            maxLength={4000}
            defaultValue={defaults.summary ?? ""}
            placeholder="What is the event about and who should submit or attend?"
            className={inputClass}
          />
          <FieldError id="summary-error" message={errors.summary} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Organiser</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("organiserName", "Organiser name", { required: true, placeholder: "e.g. Faculty of Engineering, University of …" })}
          <div>
            <Label htmlFor="organiserKind">Organiser type</Label>
            <select id="organiserKind" name="organiserKind" defaultValue={defaults.organiserKind ?? ""} className={inputClass}>
              <option value="">Not sure</option>
              {ORGANISER_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {text("organiserWebsite", "Organiser website", { type: "url", placeholder: "https://" })}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Dates</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("startDate", "Event starts", { required: true, type: "date" })}
          {text("endDate", "Event ends", { type: "date", hint: "Leave empty for a one-day event." })}
          {text("submissionDeadline", "Submission deadline", { type: "date", hint: "Leave empty if there is no call for papers." })}
          {text("notificationDate", "Notification of acceptance", { type: "date" })}
          {text("cameraReadyDate", "Camera-ready due", { type: "date" })}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold">Location and other details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="mode" required>
              Format
            </Label>
            <select id="mode" name="mode" defaultValue={defaults.mode ?? "InPerson"} className={inputClass}>
              {MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {text("city", "City", { placeholder: "e.g. Colombo", hint: "Required unless the event is online." })}
          {text("venue", "Venue", { placeholder: "e.g. Main Auditorium" })}
          {text("fee", "Registration fee", { placeholder: "e.g. LKR 5,000 for students" })}
          {text("publisher", "Proceedings published by", { placeholder: "e.g. IEEE, Springer" })}
        </div>
      </fieldset>
    </div>
  );
}
