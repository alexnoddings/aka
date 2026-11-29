import { type Actions, fail, redirect } from '@sveltejs/kit';
import {
	type FormErrors,
	getExistingSlugId,
	getForm,
	validateForm
} from '$/routes/links/validation';
import { generateId } from '$lib/id';
import { getDb } from '$/lib/server/db';

export const actions = {
	default: async ({ request, platform }) => {
		const db = getDb(platform);

		const data = await request.formData();
		const publicSlug = data.get('publicSlug') === 'on';
		const form = getForm(data);
		if (!publicSlug) form.slug = '';

		const errors = await validateForm(form, db);
		if (errors) {
			return fail(400, { ...form, publicSlug, errors });
		}

		if (publicSlug) {
			const existingSlug = await getExistingSlugId(form.slug, db);
			if (existingSlug) {
				const slugErrors: FormErrors = { slug: 'A link already exists with this slug' };
				return fail(400, { ...form, publicSlug, errors: slugErrors });
			}
		}

		const id = generateId();
		const now = new Date().toISOString();
		const slug = publicSlug ? form.slug : null;
		await db
			.prepare(
				`INSERT INTO links (id, slug, destination_url, notes, is_active, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`
			)
			.bind(id, slug, form.destination, form.notes, true, now, now)
			.run();

		return redirect(302, `/links`);
	}
} satisfies Actions;
