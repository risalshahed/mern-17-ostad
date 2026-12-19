import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState
      title="Page not found"
      text="It may have been removed, or the link may be wrong."
      href="/jobs"
      linkLabel="Browse jobs"
    />
  );
}
