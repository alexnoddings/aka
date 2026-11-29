export function getDb(platform: App.Platform | undefined): D1Database {
	const db = platform?.env.aka;
	if (!db) throw Error('database unavailable');
	return db;
}
