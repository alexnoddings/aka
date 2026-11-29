import { describe, expect, it } from 'vitest';
import { getRequestedPage, paginate } from './pagination';

describe('getRequestedPage', () => {
	it.each([
		['', 1],
		['?page=42', 42],
		['?page=text', 1],
		['?page=0', 1],
		['?page=-100', 1],
		['?other=42', 1]
	])('reads %j as page %i', (query, expected) => {
		expect(getRequestedPage(new URL(`https://admin.test/${query}`))).toBe(expected);
	});
});

describe('paginate', () => {
	it('has the correct offset', () => {
		expect(paginate(3, 25, 100)).toEqual({ currentPage: 3, totalPages: 4, offset: 50, limit: 25 });
	});

	it('clamps pages past the last page', () => {
		expect(paginate(10, 25, 30)).toMatchObject({ currentPage: 2, totalPages: 2, offset: 25 });
	});

	it('has one page when there are no items', () => {
		expect(paginate(1, 25, 0)).toMatchObject({ currentPage: 1, totalPages: 1, offset: 0 });
	});
});
