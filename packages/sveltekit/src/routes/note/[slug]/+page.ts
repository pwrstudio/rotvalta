import type { PageLoad } from './$types';
import { loadData } from '#lib/modules/sanity/index.ts';
import { queries } from '#lib/groq/index.ts';
import type { ArchivalNote, FieldNote } from '#lib/types/sanity.types.ts';

/** @type {import('./$types').PageLoad} */
export const load = (async ({params}) => {
    const note: (FieldNote | ArchivalNote) = await loadData(queries.singleNote, {slug: params.slug});
    return { note }
}) satisfies PageLoad;
