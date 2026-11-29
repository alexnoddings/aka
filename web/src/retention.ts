export const RETENTION_MONTHS = 24;
export const RETENTION_PERIOD = `${RETENTION_MONTHS} months`;

const DELETE_BATCH_SIZE = 10_000;

export function retentionCutoff(now: Date): string {
	const cutoff = new Date(now.valueOf());
	cutoff.setUTCMonth(cutoff.getUTCMonth() - RETENTION_MONTHS);
	return cutoff.toISOString();
}

export async function deleteOldRedirectEvents(env: Env, now: Date): Promise<number> {
	const cutoff = retentionCutoff(now);
	let total = 0;

	while (true) {
		const result = await env.aka
			.prepare(
				`DELETE FROM redirect_events
				WHERE id IN (
					SELECT id FROM redirect_events
					WHERE requested_at < ?
					LIMIT ?
				)`
			)
			.bind(cutoff, DELETE_BATCH_SIZE)
			.run();

		const deleted = result.meta.changes;
		total += deleted;
		if (deleted < DELETE_BATCH_SIZE) break;
	}

	return total;
}
