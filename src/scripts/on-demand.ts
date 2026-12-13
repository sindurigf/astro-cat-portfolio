/* Contract and rejected alternatives: ARCHITECTURE.md "Scripts loaded on demand". */
const triggers = document.querySelectorAll<HTMLElement>('[data-on-demand]');
const loads = new Map<string, Promise<unknown>>();

const run = (trigger: HTMLElement, url = trigger.dataset.onDemand!): void => {
  let load = loads.get(url);
  if (!load) loads.set(url, (load = import(url)));
  load.then(
    () => trigger.dispatchEvent(new Event('on-demand')),
    (error: unknown) => {
      loads.delete(url);
      reportError(error);
    },
  );
};

for (const trigger of triggers) trigger.hidden = false;

addEventListener('click', (event) => {
  const trigger = (event.target as Element).closest<HTMLElement>(
    '[data-on-demand]',
  );
  if (trigger) run(trigger);
});

/* A trigger fully on screen for the first time: `[data-on-view]`. */
/* Not 1: WebKit can report a fully shown element at a subpixel ratio such as 0.997. */
const FULLY_SHOWN = 0.99;
const viewed = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      viewed.unobserve(target);
      run(target as HTMLElement, (target as HTMLElement).dataset.onView);
    }
  },
  { threshold: FULLY_SHOWN },
);
document
  .querySelectorAll('[data-on-view]')
  .forEach((trigger) => viewed.observe(trigger));

export {};
