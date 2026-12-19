import Link from "next/link";

// The page number lives in the URL, so it survives refresh and can be shared.
// "query" keeps the current filters when moving between pages.
export default function Pagination({ path, query = {}, page, totalPages }) {
  if (totalPages <= 1) return null;

  const pageLink = (number) => `${path}?${new URLSearchParams({ ...query, page: number })}`;

  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={pageLink(page - 1)} className="btn btn-secondary">
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-stone-600">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={pageLink(page + 1)} className="btn btn-secondary">
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
