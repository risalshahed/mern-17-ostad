export function formatPrice(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-US")}`;
}

// Only allow internal redirect paths like "/checkout"
export function safeNext(next, fallback = "/") {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
    ? next
    : fallback;
}
