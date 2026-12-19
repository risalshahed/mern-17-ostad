// Shown while a part of the page is still loading.
export default function Loading({ label = "Loading…" }) {
  return (
    <p role="status" className="animate-pulse py-10 text-center text-sm text-stone-500">
      {label}
    </p>
  );
}
