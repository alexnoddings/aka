import { describe, expect, it } from 'vitest';
import { generateId } from './id';

describe('generateId', () => {
	it('is a 32 character hex string with no hyphens', () => {
		expect(generateId()).toMatch(/^[0-9a-f]{32}$/);
	});
});
