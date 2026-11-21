/**
 * Single source for case URLs. A case's collection `id` (its file name) is the
 * slug, so `getStaticPaths`, links and the view-transition back-navigation
 * all agree on it.
 */
export const CASES_BASE = "/cases";

export const caseUrl = (id: string) => `${CASES_BASE}/${id}`;
