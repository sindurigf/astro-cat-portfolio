import source from '../../ACCESSIBILITY.md?raw';
import { statementRow } from './statement-rows';
import { REPORT_BARRIER_HREF } from './paths';
import { sourceUrl } from './site';

/*
 * The volatile facts on /accessibility, read from the ACCESSIBILITY.md §1
 * table. Throws rather than defaulting: a silent default would publish a
 * statement nobody checked.
 */

const tableValue = (field: string): string => statementRow(source, field);

export const accessibilityFacts = {
  targetStandard: tableValue('Target standard'),
  conformanceStatus: tableValue('Conformance status'),
  /** ISO date. */
  lastReviewed: tableValue('Last reviewed'),
  publicReporting: tableValue('Public reporting'),
  privateReporting: tableValue('Private reporting'),
} as const;

/**
 * The public issue form with its Page Address field (`id: page`) filled in;
 * Report a Barrier on /accessibility while Public reporting is a placeholder.
 */
export const reportProblemHref = (page: URL): string => {
  const publicReporting = sourceUrl(accessibilityFacts.publicReporting);
  if (publicReporting === null) return REPORT_BARRIER_HREF;
  const form = new URL(publicReporting);
  form.searchParams.set('page', page.href);
  return form.href;
};
