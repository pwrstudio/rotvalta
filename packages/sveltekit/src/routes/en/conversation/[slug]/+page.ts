import type { PageLoad } from './$types';
import { loadData } from '#lib/modules/sanity/index.ts';
import { queries } from '#lib/groq/index.ts';
import type { Conversation } from '#lib/types/sanity.types.ts';

/** @type {import('./$types').PageLoad} */
export const load = (async ({params}) => {
    const conversation: Conversation = await loadData(queries.singleConversation, {slug: params.slug});
    return { conversation }
}) satisfies PageLoad;
