/**
 * Tiles: the time in chunky numerals, cut into a grid of rounded tiles. When the
 * minute changes the tiles slide, each row the opposite way to the one above, and
 * the new time falls into place. With reduced motion it simply changes.
 */
import { NUMERAL_PATHS } from './glyphs.js';
import { f } from './shared.js';

const N = 6; // tiles across and down
const EDGE = 5; // space round the grid
const STEP = (100 - EDGE * 2) / N;
const GAP = 0.55;
const SPOTS = [[13.6, 11.8], [57.2, 11.8], [13.6, 57.2], [57.2, 57.2]];
const last = new WeakMap();

/** The four digits of the time, in the tile's 12 or 24 hour style. */
export function timeDigits(el, z) {
  const h = el.hour12 ? z.hours % 12 || 12 : z.hours;
  return [...String(h).padStart(2, '0'), ...String(z.minutes).padStart(2, '0')].map(Number);
}

// The grid splits evenly between the four digits, so each tile only ever shows part of one.
const spot = (r, c) => (r < N / 2 ? 0 : 2) + (c < N / 2 ? 0 : 1);
const id = (r, c) => `t${r}-${c}`;

/** The piece of a numeral that one tile shows, cut to the tile's rounded shape. */
const piece = (digits, r, c) => {
  const i = spot(r, c);
  const [x, y] = SPOTS[i];
  return `<g clip-path="url(#${id(r, c)})"><path class="${i < 2 ? 'hh' : 'mm'}" d="${NUMERAL_PATHS[digits[i]]}" transform="translate(${x} ${y}) scale(1.12 1)" /></g>`;
};

export const tiles = {
  theme: 'clay',
  tickRate: () => 'minute',

  styles: /* css */ `
    .v-tiles path { fill: none; stroke-width: 11.6; stroke-linejoin: round; stroke-linecap: round; }
    .v-tiles .hh { stroke: var(--_ink); }
    .v-tiles .mm { stroke: var(--_accent); }
  `,

  template(el, z) {
    const digits = timeDigits(el, z);
    last.set(el, digits.join(''));
    let clips = '';
    let cells = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const s = f(STEP - GAP);
        clips += `<clipPath id="${id(r, c)}"><rect x="${f(EDGE + c * STEP + GAP / 2)}" y="${f(EDGE + r * STEP + GAP / 2)}" width="${s}" height="${s}" rx="2.7" /></clipPath>`;
        cells += `<g clip-path="url(#${id(r, c)})"><g class="slide" data-r="${r}" data-c="${c}">${piece(digits, r, c)}</g></g>`;
      }
    }
    return `<svg class="face v-tiles" viewBox="0 0 100 100" aria-hidden="true"><defs>${clips}</defs>${cells}</svg>`;
  },

  update(el, z, first) {
    const digits = timeDigits(el, z);
    const key = digits.join('');
    const before = last.get(el);
    if (first || before === key) return;
    last.set(el, key);
    const old = [...before].map(Number);
    for (const g of el.$$('.slide')) {
      const r = Number(g.dataset.r);
      const c = Number(g.dataset.c);
      for (const a of g.getAnimations?.() ?? []) a.cancel();
      if (el.reducedMotion || !g.animate) {
        g.innerHTML = piece(digits, r, c);
        continue;
      }
      // The old piece and the new one sit side by side and move as one, so the new piece
      // stops exactly where the old one was and nothing jumps at the end.
      const dir = r % 2 ? 1 : -1;
      g.innerHTML = `${piece(old, r, c)}<g transform="translate(${f(-STEP * dir)} 0)">${piece(digits, r, c)}</g>`;
      const order = dir > 0 ? c : N - 1 - c;
      const move = g.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${f(STEP * dir)}px, 0px)` }], {
        duration: 950, delay: r * 45 + order * 55, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'both',
      });
      move.onfinish = () => {
        g.innerHTML = piece(digits, r, c);
        move.cancel();
      };
    }
  },
};
