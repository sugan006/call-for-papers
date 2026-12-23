import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Admin sign in</h1>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <LoginForm />
      </div>
    </div>
  );
}
