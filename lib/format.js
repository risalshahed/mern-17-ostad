// Turns stored values into text that people can read.
// Safe to use in both Server and Client Components.

const LABELS = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Contract",
  internship: "Internship",
  remote: "Remote",
  entry: "Entry level",
  mid: "Mid level",
  senior: "Senior level",
  job_seeker: "Job seeker",
};

export function formatLabel(value) {
  // Values without a special label, like "pending", only need a capital letter.
  return LABELS[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDate(isoDate) {
  // Deadlines are stored in UTC, so showing UTC keeps the day correct everywhere.
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatSalary(min, max) {
  return `৳${min.toLocaleString("en-US")} – ৳${max.toLocaleString("en-US")}`;
}

// Where each role starts after logging in.
export function getHomePath(role) {
  if (role === "employer") return "/employer";
  if (role === "job_seeker") return "/jobs";
  return "/";
}
