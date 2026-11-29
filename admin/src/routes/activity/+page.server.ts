import type { PageServerLoad } from './$types';
import { getDb } from '$lib/server/db';
import { getRequestedPage, paginate } from '$lib/server/pagination';

const PAGE_SIZE = 35;

export const load: PageServerLoad = async ({ platform, url }) => {
	const db = getDb(platform);

	const conditions: string[] = [];
	const bindings: (string | number)[] = [];

	const filterLinkId = url.searchParams.get('linkId') || null;
	if (filterLinkId) {
		conditions.push('re.link_id = ?');
		bindings.push(filterLinkId);
	}

	const filterSource = url.searchParams.get('utmSource') || null;
	if (filterSource) {
		conditions.push('re.utm_source = ?');
		bindings.push(filterSource);
	}

	const filterMedium = url.searchParams.get('utmMedium') || null;
	if (filterMedium) {
		conditions.push('re.utm_medium = ?');
		bindings.push(filterMedium);
	}

	const filterCampaign = url.searchParams.get('utmCampaign') || null;
	if (filterCampaign) {
		conditions.push('re.utm_campaign = ?');
		bindings.push(filterCampaign);
	}

	const filterTerm = url.searchParams.get('utmTerm') || null;
	if (filterTerm) {
		conditions.push('re.utm_term = ?');
		bindings.push(filterTerm);
	}
	
	const filterContent = url.searchParams.get('utmContent') || null;
	if (filterContent) {
		conditions.push('re.utm_content = ?');
		bindings.push(filterContent);
	}

	const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

	const countResult = await db
		.prepare(`SELECT COUNT(*) AS total FROM redirect_events re ${whereClause}`)
		.bind(...bindings)
		.first<{ total: number }>();

	const linksResult = await db
		.prepare(`SELECT id, slug FROM links ORDER BY slug`)
		.all<LinkOption>();

	const totalEvents = countResult?.total ?? 0;
	const { currentPage, totalPages, offset, limit } = paginate(
		getRequestedPage(url),
		PAGE_SIZE,
		totalEvents
	);

	const events = await db
		.prepare(
			`SELECT re.id            AS id,
				       re.link_id       AS linkId,
				       l.slug           AS linkSlug,
				       re.requested_at  AS requestedAt,
				       re.referrer      AS referrer,
				       re.user_agent    AS userAgent,
				       re.country       AS country,
				       re.region        AS region,
				       re.city          AS city,
				       re.utm_source    AS utmSource,
				       re.utm_medium    AS utmMedium,
				       re.utm_campaign  AS utmCampaign,
				       re.utm_term      AS utmTerm,
				       re.utm_content   AS utmContent
				FROM redirect_events re
				JOIN links l ON l.id = re.link_id
				${whereClause}
				ORDER BY re.requested_at DESC
				LIMIT ? OFFSET ?`
		)
		.bind(...bindings, limit, offset)
		.all<VisitEvent>();

	return {
		events: events.results!,
		links: linksResult.results!,
		currentPage,
		totalPages,
		totalEvents,
		filters: {
			linkId: filterLinkId,
			source: filterSource,
			medium: filterMedium,
			campaign: filterCampaign,
			term: filterTerm,
			content: filterContent
		}
	};
};

type LinkOption = {
	id: string;
	slug: string;
};

type VisitEvent = {
	id: string;
	linkId: string;
	linkSlug: string;
	requestedAt: string;
	referrer: string | null;
	userAgent: string | null;
	country: string | null;
	region: string | null;
	city: string | null;
	utmSource: string | null;
	utmMedium: string | null;
	utmCampaign: string | null;
	utmTerm: string | null;
	utmContent: string | null;
};
