import Link from "next/link";

// Shown when a list has nothing in it, with a link to a useful next step.
export default function EmptyState({ title, text, href, linkLabel }) {
  return (
    <div className="rounded-lg border border-dashed border-stone-300 px-5 py-12 text-center">
      <p className="font-medium">{title}</p>
      {text && <p className="mt-1 text-sm text-stone-600">{text}</p>}
      {href && (
        <Link href={href} className="btn btn-secondary mt-4">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
