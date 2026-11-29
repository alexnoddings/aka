/*
 * Reads a trimmed string field from form data.
 * Treats missing or non-string values as empty. 
 */
export function getString(form: FormData, key: string): string {
	const value = form.get(key);
	if (!value || typeof value !== 'string') return '';
	return value.trim();
}
