/**
 * Scatter: the time in large bright digits, with a colon that blinks once a second
 * (it stays still with reduced motion), above a tumble of clock numbers that look as
 * if they've been tipped out of a dial: any way up, any size, some off the edge.
 *
 * The tumble comes from `seed`, so it stays exactly where it is from minute to
 * minute; change the seed for a different arrangement. With a `palette` or
 * `colors`, every tumbled number takes its own colour.
 */
import { tileColors } from '../core/palettes.js';
import { numeral, digits, seeded, seedOf, f } from './shared.js';

// Clock numbers in dial order, starting at 11 as if read from the top-left.
const ORDER = [11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const scatter = {
  theme: 'moss',
  tickRate: () => 'second',

  styles: /* css */ `
    :host([variant="scatter"]) .screen { background: linear-gradient(color-mix(in srgb, var(--_surface), #fff 14%), color-mix(in srgb, var(--_surface), #000 38%)); }
    .v-scatter text { font-family: var(--_font); }
    .v-scatter .now { fill: var(--_accent); font-weight: 800; letter-spacing: -0.03em; }
    .v-scatter .ampm { font-weight: 700; letter-spacing: 0; fill: var(--_ink); }
    .v-scatter .n { fill: var(--_ink); font-weight: 700; letter-spacing: -0.04em; }
  `,

  template(el) {
    const script = el.script;
    const r = seeded(seedOf(el));
    // Plain ink unless the tile asks for colours.
    const colors = el.hasAttribute('palette') || el.hasAttribute('colors') ? tileColors(el) : null;
    // Drop numbers at random, any way up, big ones first; keep a spot only if it doesn't crowd another.
    const placed = [];
    let last = -1;
    for (let tries = 0; tries < 1400 && placed.length < 40; tries++) {
      const n = placed.length;
      const size = n < 6 ? 19 + r() * 5 : n < 18 ? 11 + r() * 4 : 5.5 + r() * 3.5;
      const h = ORDER[n % 12];
      const rad = size * (h > 9 ? 0.5 : 0.37);
      const x = r() * 104 - 2;
      const y = 43 + rad + r() * (60 - rad);
      if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < (p.rad + rad) * 0.93)) continue;
      placed.push({ x, y, size, rad, h, rot: r() * 360 });
    }
    const nums = placed.map(({ x, y, size, h, rot }) => {
      let fill = '';
      if (colors) {
        let i;
        do i = Math.floor(r() * colors.length); while (colors.length > 1 && i === last);
        last = i;
        fill = ` style="fill:${colors[i]}"`;
      }
      return `<text class="n" x="${f(x)}" y="${f(y)}" font-size="${f(size)}" text-anchor="middle" dominant-baseline="central" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"${fill}>${numeral(h, script)}</text>`;
    }).join('');
    const dir = script === 'persian' ? ' direction="ltr"' : '';
    return `<svg class="face v-scatter" viewBox="0 0 100 100" aria-hidden="true"${dir}>
      <text class="now" x="50" y="30" font-size="25" text-anchor="middle"></text>
      ${nums}</svg>`;
  },

  update(el, z) {
    const now = el.$('.now');
    if (!now) return;
    const h12 = el.hour12;
    const h = h12 ? z.hours % 12 || 12 : z.hours;
    const script = el.script === 'persian' ? 'persian' : 'western';
    const text = `${digits(h12 ? h : String(h).padStart(2, '0'), script)}<tspan class="colon" dy="-2" style="opacity:${!el.reducedMotion && z.seconds % 2 ? 0.12 : 1}">:</tspan><tspan dy="2">${digits(String(z.minutes).padStart(2, '0'), script)}</tspan>`;
    const ampm = h12 ? `<tspan class="ampm" font-size="7" dx="1" dy="-11">${z.hours < 12 ? 'am' : 'pm'}</tspan>` : '';
    now.innerHTML = `${text}${ampm}`;
  },
};
