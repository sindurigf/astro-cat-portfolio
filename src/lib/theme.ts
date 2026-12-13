/** "light" or "dark"; absent while the visitor follows the system. */
export const THEME_STORAGE_KEY = 'theme';

/** Longest a theme pick waits for theme-hop-run.ts to load and start the hop; the hop then shows the pick on the pull. */
export const THEME_HOLD_LIMIT_MS = 2000;

export const THEME_CHOICES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number]['value'];
export type Theme = Exclude<ThemeChoice, 'system'>;

export const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark';
