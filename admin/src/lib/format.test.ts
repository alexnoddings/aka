import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeDateRelativeLong, makeDateRelativeShort } from './format';

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date(2026, 11, 29, 16, 18, 0));
});

afterEach(() => {
	vi.useRealTimers();
});

describe('makeDateRelativeLong', () => {
	it('says "never" for missing dates', () => {
		expect(makeDateRelativeLong(undefined)).toBe('Never');
	});

	it('describes "today at" and "yesterday at"', () => {
		expect(makeDateRelativeLong(new Date(2026, 11, 29, 9, 42).toISOString())).toMatch(/^today at/);
		expect(makeDateRelativeLong(new Date(2026, 11, 28, 9, 42).toISOString(), true)).toMatch(
			/^Yesterday at/
		);
	});

	it('does not include year if current', () => {
		expect(makeDateRelativeLong(new Date(2026, 0, 1, 9).toISOString())).not.toMatch(/2026/);
		expect(makeDateRelativeLong(new Date(2026, 5, 1, 9).toISOString())).not.toMatch(/2026/);
	});

	it('does not include year if not current', () => {
		expect(makeDateRelativeLong(new Date(2020, 0, 1, 9).toISOString())).toMatch(/2020/);
	});
});

describe('makeDateRelativeShort', () => {
	it.each([
		[new Date(2026, 11, 29, 16, 18, 0), 'now'],
		[new Date(2026, 11, 29, 16, 17, 1), 'now'],
		[new Date(2026, 11, 29, 16, 1), '17m'],
		[new Date(2026, 11, 29, 13, 10), '3h'],
		[new Date(2026, 11, 24, 1, 0), '5d'],
		[new Date(2024, 11, 29, 1, 0), '2y']
	])('formats "%s" as "%s"', (date, expected) => {
		expect(makeDateRelativeShort(date.toISOString())).toBe(expected);
	});

	it('uses a dash for missing dates', () => {
		expect(makeDateRelativeShort(undefined)).toBe('-');
	});
});
