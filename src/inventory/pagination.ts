import { type PageInfo, type PaginationState } from "@dashboard/hooks/usePaginator";

const parseCursor = (cursor: string | undefined): number | null =>
  cursor && /^\d+$/.test(cursor) ? Number(cursor) : null;

/** Pages a list held in the browser like an API connection. Cursors are positions in the list. */
export const paginateItems = <T>(
  items: T[],
  { first, last, after, before }: PaginationState,
): { items: T[]; pageInfo: PageInfo } => {
  const pageSize = first ?? last ?? items.length;
  const afterIndex = parseCursor(after);
  const beforeIndex = parseCursor(before);
  let start = 0;

  if (afterIndex !== null) {
    start = afterIndex + 1;
  } else if (beforeIndex !== null) {
    start = Math.max(0, beforeIndex - pageSize);
  }

  const page = items.slice(start, start + pageSize);

  return {
    items: page,
    pageInfo: {
      startCursor: String(start),
      endCursor: page.length > 0 ? String(start + page.length - 1) : null,
      hasPreviousPage: start > 0,
      hasNextPage: start + page.length < items.length,
    },
  };
};
