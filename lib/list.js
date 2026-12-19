// Helpers shared by every list, so sorting and paging work the same everywhere.

export function newestFirst(items) {
  // Reversing first puts the latest item on top when two share the same time.
  return [...items].reverse().sort((a, b) => {
    if (a.createdAt === b.createdAt) return 0;
    return a.createdAt < b.createdAt ? 1 : -1;
  });
}

export function paginate(items, { page, limit }) {
  const totalPages = Math.ceil(items.length / limit);
  // A page that is too high becomes the last page, so deleting the only
  // item on a page never leaves the user with an empty screen.
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const start = (currentPage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    page: currentPage,
    limit,
    total: items.length,
    totalPages,
  };
}
