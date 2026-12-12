import type { PageLoad } from './$types';
import { loadData } from '#lib/modules/sanity/index.ts';
import { queries } from '#lib/groq/index.ts';
import type { Page } from '#lib/types/sanity.types.ts';

/** @type {import('./$types').PageLoad} */
export const load = (async ({params}) => {
    const page: Page = await loadData(queries.singlePage, {slug: params.slug});
    return { page }
}) satisfies PageLoad;
