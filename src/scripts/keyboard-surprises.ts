/*
 * Keyboard Surprises: typing "kitty" loads src/scripts/keyboard-surprises-run.ts and
 * sends its cats. The switch in each theme menu turns it off (SC 2.1.4).
 * Kept small: every page's script budget carries it (tests/performance.spec.ts).
 */
import {
  SURPRISE_WORD,
  SURPRISE_EVENT,
  SURPRISE_KEY,
  SURPRISE_OFF,
} from '../lib/keyboard-surprises';

const switches = document.querySelectorAll<HTMLInputElement>(
  '[data-keyboard-surprises]',
);

/* Blocked storage leaves only what was chosen on this page. */
let on = true;
const isOn = (): boolean => {
  try {
    return localStorage.getItem(SURPRISE_KEY) !== SURPRISE_OFF;
  } catch {
    return on;
  }
};
const show = (): void =>
  switches.forEach((toggle) => (toggle.checked = isOn()));

switches.forEach((toggle) =>
  toggle.addEventListener('change', () => {
    on = toggle.checked;
    try {
      if (on) localStorage.removeItem(SURPRISE_KEY);
      else localStorage.setItem(SURPRISE_KEY, SURPRISE_OFF);
    } catch {
      /* Storage is unavailable; the choice holds for this page. */
    }
    show();
  }),
);
show();
addEventListener('pageshow', show);

let typed = '';
document.addEventListener('keydown', (event) => {
  typed =
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    (event.target as Element).closest(
      'input, textarea, select, [contenteditable]',
    )
      ? ''
      : (typed + event.key).slice(-SURPRISE_WORD.length);
  const url = switches[0]?.dataset.keyboardSurprises;
  if (typed !== SURPRISE_WORD || !url || !isOn()) return;
  typed = '';
  /* keyboard-surprises-run.ts listens for the event and checks reduced motion; a URL import adds no Vite preload helper. */
  import(/* @vite-ignore */ url).then(
    () => dispatchEvent(new Event(SURPRISE_EVENT)),
    reportError,
  );
});
