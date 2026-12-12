/**
 * On a post, the footer mascot waits below the name band's top and pops up
 * and waves once when the band comes into view. Without JavaScript or under
 * reduced motion it never leaves its place.
 */

const POP_MS = 600;
const WAVE_MS = 1200;
/* The share of the band on screen before the mascot pops up. */
const BAND_SHOWN = 0.6;
const TUCKED = '[data-tucked]';

const mascot = document.querySelector<HTMLImageElement>('.footer-mascot');
const band = document.querySelector<HTMLElement>('.footer-name');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

const untuck = (): void => {
  mascot?.removeAttribute('data-tucked');
};

const popUp = (el: HTMLImageElement): void => {
  untuck();
  const pop = el.animate(
    [
      { translate: '0 100%', clipPath: 'inset(0 0 100% 0)' },
      { translate: '0 -8%', clipPath: 'inset(0 0 -8% 0)', offset: 0.6 },
      { translate: '0 0', clipPath: 'inset(0 0 0 0)' },
    ],
    { duration: POP_MS, easing: 'ease-out' },
  );
  pop.finished
    .then(() => {
      /* Its own origin stays top left, which Let It Fall measures from. */
      el.animate(
        [
          { rotate: '0deg', transformOrigin: '50% 100%' },
          { rotate: '-10deg', transformOrigin: '50% 100%' },
          { rotate: '4deg', transformOrigin: '50% 100%' },
          { rotate: '-10deg', transformOrigin: '50% 100%' },
          { rotate: '0deg', transformOrigin: '50% 100%' },
        ],
        { duration: WAVE_MS },
      );
    })
    .catch((error: unknown) => {
      /* Cancelled, as when Let It Fall takes the mascot: nothing to wave. */
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        throw error;
      }
    });
};

const watch = (el: HTMLImageElement, target: HTMLElement): void => {
  el.setAttribute('data-tucked', '');
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (el.matches(TUCKED) && motion.matches) popUp(el);
      else untuck();
    },
    { threshold: BAND_SHOWN },
  );
  observer.observe(target);
  motion.addEventListener('change', untuck, { once: true });
  /* Capture: before Let It Fall's own handler measures the mascot. */
  document.addEventListener(
    'click',
    (event) => {
      if ((event.target as Element | null)?.closest('[data-let-it-fall]')) {
        observer.disconnect();
        untuck();
      }
    },
    { capture: true },
  );
};

if (mascot && band && motion.matches) watch(mascot, band);
