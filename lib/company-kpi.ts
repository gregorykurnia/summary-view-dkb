/** The S2 2026 company KPI ratings, safe to use in browser code (no file reads). */
export type CompanyKpiRatings = Record<string, number>;

const ITEMS = ['Sales', 'CM Selling'];

/**
 * Support staff's company KPIs for S2 (Sales, CM Selling). The client asked to leave them
 * empty, counted as 0 as in the export, until the real S2 figures arrive on 18 January 2027
 * (client request, 19 Dec 2026). Put the real ratings here then, e.g. { Sales: 3.1, 'CM Selling': 3.6 }:
 * every S2 score, year score and grade follows, and the notes about it disappear.
 */
export const COMPANY_KPI_S2: CompanyKpiRatings = {};

/** Pending while empty. Anything but empty or exactly the two ratings, each from 1 to 5, is an error. */
export function isCompanyKpiPending(ratings: CompanyKpiRatings): boolean {
  const names = Object.keys(ratings);
  if (names.length === 0) return true;
  const complete = names.length === ITEMS.length && ITEMS.every(item => ratings[item] >= 1 && ratings[item] <= 5);
  if (!complete) {
    throw new Error(
      `COMPANY_KPI_S2 in lib/company-kpi.ts must be empty or hold exactly ${ITEMS.map(i => `"${i}"`).join(' and ')}, each from 1 to 5.`,
    );
  }
  return false;
}

/** Read when this file loads, so a wrong entry above stops the build. */
export const s2CompanyKpiPending = isCompanyKpiPending(COMPANY_KPI_S2);
