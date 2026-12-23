"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, API_URL, adminSend } from "@/lib/adminApi";
import { errorStateFrom, formToAdminEventInput } from "@/lib/eventForm";
import type { AdminEvent, FormState } from "@/lib/types";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: "Enter your email and password." };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return { message: "Could not reach the API. Is it running?" };
  }

  if (res.status === 401) return { message: "Wrong email or password." };
  if (!res.ok) return errorStateFrom(res);

  const { token, expiresAt } = (await res.json()) as { token: string; expiresAt: string };
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

/** Creates (id null) or updates an event. */
export async function saveEventAction(id: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const input = formToAdminEventInput(formData);
  const res = id === null ? await adminSend("POST", "/api/admin/events", input) : await adminSend("PUT", `/api/admin/events/${id}`, input);
  if (!res.ok) return errorStateFrom(res);

  const saved = (await res.json()) as AdminEvent;
  updateTag("events");
  if (id === null) redirect(`/admin/events/${saved.id}?created=1`);
  return { ok: true, message: `Saved at ${new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo" })}.` };
}

export async function approveSubmissionAction(submissionId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const input = formToAdminEventInput(formData);
  const res = await adminSend("POST", `/api/admin/submissions/${submissionId}/approve`, input);
  if (!res.ok) return errorStateFrom(res);

  const created = (await res.json()) as AdminEvent;
  updateTag("events");
  redirect(`/admin/events/${created.id}?created=1`);
}

export async function rejectSubmissionAction(submissionId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const note = String(formData.get("note") ?? "").trim();
  const res = await adminSend("POST", `/api/admin/submissions/${submissionId}/reject`, { note: note || null });
  if (!res.ok) return errorStateFrom(res);
  redirect("/admin/submissions?rejected=1");
}
