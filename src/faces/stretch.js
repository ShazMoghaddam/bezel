/**
 * Stretch: the time in words, in tall capitals that stretch to fill the screen. The
 * hour gets the most room and the longer words are drawn shorter. When the minute
 * changes, the old word folds away as the new one stretches into its place. The line
 * weight stays even across a word.
 *
 * The words are English.
 */
import { letterPath, letterWidth } from './glyphs.js';
import { numberWord, f } from './shared.js';

const X = 11;
const WIDTH = 78;
const TOP = 11;
const HEIGHT = 78;
const WEIGHT = 5;
const GAP = 9; // between the centre lines of two rows
const TIME = 1500; // how long a change takes, in ms
const state = new WeakMap();

/** The rows of words: ["TEN", "OH", "NINE"], ["TEN", "TWENTY", "ONE"], ["TEN", "O'CLOCK"]. */
export function stretchRows(hours, minutes) {
  const h = numberWord(hours % 12 || 12).toUpperCase();
  if (!minutes) return [h, "O'CLOCK"];
  if (minutes < 10) return [h, 'OH', numberWord(minutes).toUpperCase()];
  return [h, ...numberWord(minutes).toUpperCase().split('-')];
}

/** Row heights: the hour leads, and long words sit shorter than short ones. */
function heights(rows) {
  const share = rows.map((w, i) => (i ? 1 : 1.75) * (w.length > 6 ? 0.72 : w.length > 4 ? 0.88 : 1));
  const total = share.reduce((a, b) => a + b, 0);
  const free = HEIGHT - GAP * (rows.length - 1);
  return share.map((s) => (s / total) * free);
}

/** One word, drawn `h` tall with its top at `y`. Very short rows thin out and fade, so they can grow from nothing. */
function rowPath(word, hour, y, h) {
  if (h < 0.05) return '';
  const units = [...word].reduce((a, ch) => a + letterWidth(ch), 0);
  const full = Math.min(WEIGHT, 22 / word.length);
  const weight = Math.min(full, h * 0.3);
  const space = full * 1.75;
  const unit = (WIDTH - space * (word.length - 1)) / units;
  let x = X;
  const d = [...word].map((ch) => {
    const w = letterWidth(ch) * unit;
    const path = letterPath(ch, x, y, w, h);
    x += w + space;
    return path;
  }).join(' ');
  const fade = h < 10 ? ` opacity="${f(h / 10)}"` : '';
  return `<path class="r${hour ? 0 : 1}" d="${d}" stroke-width="${f(weight)}"${fade} />`;
}

/** A settled layout: every word with its height. */
const layout = (rows) => heights(rows).map((h, i) => ({ word: rows[i], hour: i === 0, h }));

/**
 * The rows of two layouts together, each with the height it starts and ends at. A word
 * in both just changes height; an old word folds away as the new one grows below it.
 */
export function blend(from, to) {
  const out = [];
  for (let i = 0; i < Math.max(from.length, to.length); i++) {
    const a = from[i];
    const b = to[i];
    if (a && b && a.word === b.word) out.push({ word: a.word, hour: a.hour, h: [a.h, b.h] });
    else {
      if (a) out.push({ word: a.word, hour: a.hour, h: [a.h, 0] });
      if (b) out.push({ word: b.word, hour: b.hour, h: [0, b.h] });
    }
  }
  return out;
}

/**
 * Where each row sits, `t` of the way through a change. Every word on show keeps a gap
 * above it, and the heights share out what's left, so words never overlap and always
 * fill the screen.
 */
export function placeRows(items, t) {
  const raw = items.map(({ h: [a, b] }) => a + (b - a) * t);
  const shown = raw.map((h) => Math.min(1, h / 9));
  let seen = 0;
  const gaps = shown.map((v) => {
    const g = GAP * v * Math.min(1, seen);
    seen += v;
    return g;
  });
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const k = (HEIGHT - sum(gaps)) / sum(raw);
  let y = TOP;
  return raw.map((r, i) => {
    y += gaps[i];
    const row = { y, h: r * k };
    y += r * k;
    return row;
  });
}

const draw = (items, t) => placeRows(items, t).map(({ y, h }, i) => rowPath(items[i].word, items[i].hour, y, h)).join('');

const settled = (rows) => {
  const l = layout(rows);
  return draw(blend(l, l), 1);
};

export const stretch = {
  theme: 'plum',
  tickRate: () => 'minute',

  styles: /* css */ `
    .v-stretch path { fill: none; stroke: var(--_ink); stroke-linecap: round; stroke-linejoin: round; }
    .v-stretch .r0 { stroke: var(--_accent); }
  `,

  template(el, z) {
    const rows = stretchRows(z.hours, z.minutes);
    state.set(el, rows);
    return `<svg class="face v-stretch" viewBox="0 0 100 100" aria-hidden="true">${settled(rows)}</svg>`;
  },

  update(el, z, first) {
    const rows = stretchRows(z.hours, z.minutes);
    const before = state.get(el);
    if (first || !before || before.join(' ') === rows.join(' ')) return;
    state.set(el, rows);
    const svg = el.$('.v-stretch');
    if (el.reducedMotion || typeof requestAnimationFrame !== 'function') {
      svg.innerHTML = settled(rows);
      return;
    }
    const items = blend(layout(before), layout(rows));
    let start;
    const step = (now) => {
      if (state.get(el) !== rows || !svg.isConnected) return; // a newer time has taken over
      start ??= now;
      const t = Math.min(1, (now - start) / TIME);
      // Ease in and out gently, with no sudden start or stop.
      svg.innerHTML = t < 1 ? draw(items, t * t * t * (t * (t * 6 - 15) + 10)) : settled(rows);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
};
