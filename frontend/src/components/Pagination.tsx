import Link from "next/link";
import { toQueryString } from "@/lib/api";
import type { EventSearch } from "@/lib/types";

export function Pagination({ search, page, totalPages }: { search: EventSearch; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `/events?${toQueryString({ ...search, page: p, pageSize: undefined })}`;
  const linkClass = "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:border-teal-600 hover:text-teal-700";

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className={linkClass}>
          ← Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-slate-600">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className={linkClass}>
          Next →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
