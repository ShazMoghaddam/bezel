/**
 * Orbit: a round black dial with no marks on it, just the hands, the date and two
 * circles. The white one goes round the rim once an hour, in step with the minute
 * hand, and carries the time in figures, hour over minutes and always upright, so the dial can be read at a
 * glance. The coloured dot circles inside it once a minute, in place of a seconds hand.
 *
 * It has no frame unless you ask for one: just the dial and its shadow, on whatever
 * page it sits on. `frame="device"` or `"metal"` adds a round rim. The case is always
 * round, so `--bezel-radius` has no effect. The surface colour is the colour of the dial.
 */
import { names } from '../core/time.js';
import { analogHands, turnHands, f } from './shared.js';
import { handAngles } from '../core/time.js';
import { esc } from '../core/frame.js';

const RING = 36; // how far out the white circle travels
const DOT = 3.2; // its size
const FIG = 0.86; // the size of the figures in it, as a share of DOT
const pad = (n) => String(n).padStart(2, '0');

export const orbit = {
  theme: 'gallery',

  styles: /* css */ `
    :host([variant="orbit"]) { --_rim-r: 50cqw; }
    :host([variant="orbit"]) .screen { background: var(--_surface); border-radius: 50%; }
    :host([variant="orbit"]) .frame--none .screen { background: none; overflow: visible; }
    :host([variant="orbit"]) :is(.frame--device, .frame--bezel, .frame--metal) :is(.plate, .rim) { display: none; }
    .v-orbit .plate { fill: var(--_surface); filter: url(#cast); }
    .v-orbit .rim { fill: none; stroke: var(--_ink); stroke-opacity: .12; stroke-width: 0.5; }
    .v-orbit .far { fill: var(--_ink); }
    .v-orbit .now { font-family: var(--_font); font-weight: 700; letter-spacing: -0.03em; fill: var(--_surface); font-variant-numeric: tabular-nums lining-nums; }
    .v-orbit .near { fill: var(--_accent); }
    .v-orbit .date { font-family: var(--_font); font-size: 2.8px; font-weight: 500; fill: var(--_ink); letter-spacing: 0.01em; }
  `,

  template(el, z) {
    const n = names(el.locale);
    const long = new Intl.DateTimeFormat(el.locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(z.year, z.month, z.day));
    const date = el.flag('hide-date') ? '' : `<text class="date">${[long, n.weekdayLong[z.weekday], String(z.year)]
      .map((t, i) => `<tspan x="36.5" y="${65.6 + i * 3.7}">${esc(t)}</tspan>`).join('')}</text>`;
    const seconds = el.showSeconds;
    return `<svg class="face v-orbit" viewBox="${el.frame === 'none' ? '5.5 5.5 89 89' : '8 8 84 84'}" aria-hidden="true">
      <defs><filter id="cast" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0.9" dy="1.3" stdDeviation="0.9" flood-color="#000" flood-opacity="0.32" /></filter></defs>
      <circle class="plate" cx="50" cy="50" r="42" /><circle class="rim" cx="50" cy="50" r="41.2" />
      ${date}
      <g class="far-dot"><circle class="far" r="${DOT}" /><text class="now" font-size="${f(DOT * FIG)}" text-anchor="middle"><tspan class="now-h" x="0" y="${f(DOT * -0.09)}"></tspan><tspan class="now-m" x="0" y="${f(DOT * 0.71)}"></tspan></text></g>
      ${seconds ? '<g class="near-dot"><circle class="near" cx="50" cy="19.4" r="1.4" /></g>' : ''}
      ${analogHands(el, { hour: 16.5, minute: 24.5, second: 27, tail: 5, width: 2.1, weight: 0.85, seconds: false })}</svg>`;
  },

  update(el, z) {
    const a = handAngles(z, { smooth: el.tickRate === 'frame' });
    turnHands(el, { hour: a.hour, minute: a.minute });
    // Moved rather than turned, so the figures stay upright.
    const rad = (a.minute * Math.PI) / 180;
    el.$('.far-dot')?.setAttribute('transform', `translate(${f(50 + Math.sin(rad) * RING)} ${f(50 - Math.cos(rad) * RING)})`);
    const write = (sel, text) => {
      const node = el.$(sel);
      if (node && node.textContent !== text) node.textContent = text;
    };
    write('.now-h', el.hour12 ? String(z.hours % 12 || 12) : pad(z.hours));
    write('.now-m', pad(z.minutes));
    el.$('.near-dot')?.setAttribute('transform', `rotate(${a.second.toFixed(3)} 50 50)`);
  },
};
