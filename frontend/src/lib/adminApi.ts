import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "cfp_admin";
const API_URL = process.env.API_URL ?? "http://localhost:5054";

/** The admin's JWT from the httpOnly cookie, or a redirect to the login page. */
export async function requireToken(): Promise<string> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) redirect("/admin/login");
  return token;
}

/** Uncached GET for admin pages. A 401 means the session has expired. */
export async function adminGet<T>(path: string): Promise<T | null> {
  const token = await requireToken();
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/admin/login");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Admin API request failed (${res.status}): ${path}`);
  return (await res.json()) as T;
}

/** Sends a change to the admin API and returns the raw response for the caller to handle. */
export async function adminSend(method: "POST" | "PUT", path: string, body: unknown): Promise<Response> {
  const token = await requireToken();
  return fetch(`${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

export { API_URL };
