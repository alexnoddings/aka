const ONE_MINUTE = 60 * 1000;

export function minutesAgo(minutes: number): string {
	return new Date(Date.now() - minutes * ONE_MINUTE).toISOString();
}

export function daysAgo(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() - days);
	return date.toISOString();
}
