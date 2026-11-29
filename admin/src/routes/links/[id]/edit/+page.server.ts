import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import {
	type FormErrors,
	getExistingSlugId,
	getForm,
	idExists,
	validateForm
} from '$/routes/links/validation';
import { getDb } from '$lib/server/db';

export const load: PageServerLoad = async ({ params, platform }) => {
	const db = getDb(platform);

	const id = params.id;
	const link = await db
		.prepare(`SELECT id, slug, destination_url AS destinationUrl, notes FROM links WHERE id=?`)
		.bind(id)
		.first<Link>();

	return { link };
};

type Link = {
	id: string;
	slug: string | null;
	destinationUrl: string;
	notes: string | null;
};

export const actions = {
	default: async ({ request, platform, params }) => {
		const id = params.id;
		const db = getDb(platform);

		const data = await request.formData();
		const publicSlug = data.get('publicSlug') === 'on';
		const form = getForm(data);
		if (!publicSlug) form.slug = '';

		if (!(await idExists(id, db))) {
			const notFoundErrors: FormErrors = { id: 'Link not found' };
			return fail(404, { ...form, publicSlug, errors: notFoundErrors });
		}

		const errors = await validateForm(form, db);
		if (errors) {
			return fail(400, { ...form, publicSlug, errors });
		}

		if (publicSlug) {
			const existingSlug = await getExistingSlugId(form.slug, db);
			if (existingSlug && existingSlug !== id) {
				const slugErrors: FormErrors = { slug: 'A different link already exists with this slug' };
				return fail(400, { ...form, publicSlug, errors: slugErrors });
			}
		}

		const now = new Date().toISOString();
		const slug = publicSlug ? form.slug : null;
		await db
			.prepare(
				`UPDATE links
                SET slug            = ?2,
                    destination_url = ?3,
                    notes           = ?4,
                    updated_at      = ?5
                WHERE id = ?1`
			)
			.bind(id, slug, form.destination, form.notes, now)
			.run();

		return redirect(302, `/links`);
	}
} satisfies Actions;
