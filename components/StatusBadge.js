import { formatLabel } from "@/lib/format";

// One color per status, for both jobs and applications.
const STYLES = {
  open: "bg-green-100 text-green-800",
  closed: "bg-stone-200 text-stone-700",
  expired: "bg-amber-100 text-amber-800",
  pending: "bg-amber-100 text-amber-800",
  reviewed: "bg-blue-100 text-blue-800",
  shortlisted: "bg-violet-100 text-violet-800",
  rejected: "bg-red-100 text-red-800",
  hired: "bg-green-100 text-green-800",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {formatLabel(status)}
    </span>
  );
}
