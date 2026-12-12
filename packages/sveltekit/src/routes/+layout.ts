import type { LayoutLoad } from './$types';
import { getSanityData } from "#lib/modules/sanity/getSanityData.ts"

/** @type {import('./$types').LayoutLoad} */
export const load = (async () => {
    return await getSanityData();
}) satisfies LayoutLoad;
