interface PaginationQuery {
  page?: string;
  limit?: string;
}

interface PaginationOptions {
  defaultLimit?: number;
  maxLimit?: number;
}

interface PaginationResult {
  paginate: boolean;
  page?: number;
  limit?: number;
  offset?: number;
}

export function parsePagination(
  query: PaginationQuery,
  { defaultLimit = 50, maxLimit = 100 }: PaginationOptions = {}
): PaginationResult {
  const hasPage = query.page !== undefined && query.page !== "";
  const hasLimit = query.limit !== undefined && query.limit !== "";

  if (!hasPage && !hasLimit) {
    return { paginate: false };
  }

  const page = hasPage ? Math.max(1, Number.parseInt(query.page!, 10) || 1) : 1;
  const limit = hasLimit
    ? Math.min(
        maxLimit,
        Math.max(1, Number.parseInt(query.limit!, 10) || defaultLimit)
      )
    : defaultLimit;

  return {
    paginate: true,
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

export function buildPaginationMeta({
  page,
  limit,
  total,
}: {
  page: number;
  limit: number;
  total: number;
}) {
  return {
    page,
    limit,
    total,
    totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
  };
}
