import { REPORT_BARRIER_HREF } from './paths';
import { sourceUrl } from './site';

/*
 * Injected by `vite.define` in astro.config.mjs from the ACCESSIBILITY.md
 * table, so the header never pulls that file into the Worker bundle.
 */
declare const __PUBLIC_REPORTING__: string;

/**
 * The public issue form with its Page Address field (`id: page`) filled in, or
 * Report a Barrier on /accessibility while Public reporting is a placeholder.
 */
export const reportProblemHref = (page: URL): string => {
  const publicReporting = sourceUrl(__PUBLIC_REPORTING__);
  if (publicReporting === null) return REPORT_BARRIER_HREF;
  const form = new URL(publicReporting);
  form.searchParams.set('page', page.href);
  return form.href;
};
