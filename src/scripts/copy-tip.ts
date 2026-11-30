/* The /brand Copy tip: hidden by Escape. src/scripts/copy.ts draws it. */
export {};

/* SC 1.4.13: Escape hides the tip without moving focus; entering or focusing the button brings it back. */
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const wrap of document.querySelectorAll<HTMLElement>(
    '.copy-wrap:hover, .copy-wrap:focus-within',
  )) {
    wrap.dataset.dismissed = '';
  }
});

const rearm = (event: Event): void => {
  const wrap = (event.target as Element).closest<HTMLElement>('.copy-wrap');
  const from = (event as PointerEvent | FocusEvent).relatedTarget;
  if (wrap && !(from instanceof Node && wrap.contains(from))) {
    delete wrap.dataset.dismissed;
  }
};
document.addEventListener('pointerover', rearm);
document.addEventListener('focusin', rearm);
