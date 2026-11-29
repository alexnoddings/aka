export type Pagination = {
	currentPage: number;
	totalPages: number;
	offset: number;
	limit: number;
};

/** Reads `?page=` from the URL. Falls back to page 1 if missing or invalid. */
export function getRequestedPage(url: URL): number {
	const page = parseInt(url.searchParams.get('page') ?? '1', 10);
	return isNaN(page) ? 1 : Math.max(1, page);
}

/** Clamps the requested page to the available pages, and calculates out the offset. */
export function paginate(requestedPage: number, pageSize: number, totalItems: number): Pagination {
	const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
	const currentPage = Math.min(requestedPage, totalPages);
	return {
		currentPage,
		totalPages,
		offset: (currentPage - 1) * pageSize,
		limit: pageSize
	};
}
