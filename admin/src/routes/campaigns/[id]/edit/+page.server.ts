import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import {
	type CampaignFormErrors,
	campaignIdExists,
	getCampaignForm,
	validateCampaignForm
} from '$/routes/campaigns/validation';
import { getDb } from '$lib/server/db';

export const load: PageServerLoad = async ({ params, platform }) => {
	const db = getDb(platform);

	const campaign = await db
		.prepare(`SELECT id, name, notes FROM campaigns WHERE id=?`)
		.bind(params.id)
		.first<{ id: string; name: string; notes: string | null }>();

	return { campaign };
};

export const actions = {
	default: async ({ request, platform, params }) => {
		const db = getDb(platform);

		const data = await request.formData();
		const form = getCampaignForm(data);

		if (!(await campaignIdExists(params.id, db))) {
			const notFoundErrors: CampaignFormErrors = { id: 'Campaign not found' };
			return fail(404, { ...form, errors: notFoundErrors });
		}

		const errors = validateCampaignForm(form);
		if (errors) return fail(400, { ...form, errors });

		const now = new Date().toISOString();
		await db
			.prepare(`UPDATE campaigns SET name=?2, notes=?3, updated_at=?4 WHERE id=?1`)
			.bind(params.id, form.name, form.notes || null, now)
			.run();

		return redirect(302, `/campaigns/${params.id}`);
	}
} satisfies Actions;
