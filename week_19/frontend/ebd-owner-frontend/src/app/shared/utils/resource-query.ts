export function resourceListPath(
  path: string,
  paged: boolean,
  page: number,
  keyword: string,
  status: string,
): string {
  if (!paged) return path;
  const query = new URLSearchParams({ page: String(page), size: '20' });
  if (keyword) query.set('keyword', keyword);
  if (status) query.set('status', status);
  return `${path}?${query}`;
}
