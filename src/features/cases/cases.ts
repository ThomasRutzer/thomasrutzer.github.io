import { CATALOG_BASE } from "@lib/routes";

/**
 * Single source for case URLs. A case's collection `id` (its file name) is the
 * slug, so `getStaticPaths`, links and the view-transition back-navigation
 * all agree on it. Detail pages live under the catalog: `/catalog/<slug>`.
 */
export const caseUrl = (id: string) => `${CATALOG_BASE}/${id}`;
