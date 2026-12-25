/**
 * Shapes drawn for Bezel, so the big faces look the same on every device.
 *
 * NUMERAL_PATHS   0 to 9 as single-weight strokes in a 26 x 31 box (Tiles)
 * letterPath      capitals that stretch to any width and height at an even weight (Stretch)
 */
import { f } from './shared.js';

export const NUMERAL_PATHS = [
  'M13 0 C20.2 0 26 5.8 26 13 L26 18 C26 25.2 20.2 31 13 31 C5.8 31 0 25.2 0 18 L0 13 C0 5.8 5.8 0 13 0',
  'M5 5 L15 0 L15 31',
  'M1 8 C2 -3 25 -3 25 8.5 C25 17 1 20 1 31 L26 31',
  'M1 5 C5 -2 24 -2.5 24 7 C24 13 19 15 11 15 C20 15 26 17 26 23 C26 33.5 5 33 0 26',
  'M20 31 L20 0 L0 22 L27 22',
  'M24 0 L4 0 L2 14 C9 9 26 10 26 20.5 C26 33 6 33.5 0 27',
  'M21 0 C10 3 0 11 0 20.5 C0 27 5.8 31 13 31 C20.2 31 26 27 26 21 C26 15 20.2 12 13 12 C6 12 1 15 0 20.5',
  'M0 0 L26 0 L9 31',
  'M13 0 C19 0 24 2.6 24 7.2 C24 12 19 14.5 13 14.5 C7 14.5 2 12 2 7.2 C2 2.6 7 0 13 0 M13 14.5 C20.5 14.5 26 17.5 26 22.7 C26 28 20.5 31 13 31 C5.5 31 0 28 0 22.7 C0 17.5 5.5 14.5 13 14.5',
  'M5 31 C16 28 26 20 26 10.5 C26 4 20.2 0 13 0 C5.8 0 0 4 0 10 C0 16 5.8 19 13 19 C20 19 25 16 26 10.5',
];

const K = 0.5523; // control-point distance for a quarter circle

/** How wide each capital is next to the others. */
const WIDTH = { I: 0, "'": 0, '-': 0.5, W: 1.45, E: 0.82, F: 0.8, L: 0.78, K: 0.95, C: 0.95 };
export const letterWidth = (ch) => WIDTH[ch] ?? 1;

/** The centre line of a capital filling a `w` x `h` box with its top left at (x, y). */
export function letterPath(ch, x, y, w, h) {
  const P = (a, b) => `${f(x + a * w)} ${f(y + b * h)}`;
  const line = (...pts) => `M${pts.map(([a, b]) => P(a, b)).join(' L')}`;
  // Corners stay round however tall or wide the letter gets.
  const r = Math.min(w, h) / 2;
  const at = (a, b) => `${f(x + a)} ${f(y + b)}`;
  const q = (x1, y1, x2, y2, x3, y3) => ` C${at(x1, y1)} ${at(x2, y2)} ${at(x3, y3)}`;
  const c = r * (1 - K);
  switch (ch) {
    case 'C':
      return `M${at(w, r)}${q(w, c, w - c, 0, w - r, 0)} L${at(r, 0)}${q(c, 0, 0, c, 0, r)} L${at(0, h - r)}${q(0, h - c, c, h, r, h)} L${at(w - r, h)}${q(w - c, h, w, h - c, w, h - r)}`;
    case 'E': return `${line([1, 0], [0, 0], [0, 1], [1, 1])} ${line([0, 0.5], [0.86, 0.5])}`;
    case 'F': return `${line([1, 0], [0, 0], [0, 1])} ${line([0, 0.5], [0.86, 0.5])}`;
    case 'G': {
      // The top stroke stops halfway round the corner, which leaves room for the bar.
      const mid = (p0, p1, p2, p3) => (p0 + 3 * p1 + 3 * p2 + p3) / 8;
      const sx = mid(w, w, w - c, w - r);
      const sy = mid(r, c, 0, 0);
      const x2 = (w + 2 * (w - c) + (w - r)) / 4;
      const y2 = c / 4;
      const x3 = (2 * w - c - r) / 2;
      const bar = Math.max(h * 0.56, h - r);
      return `M${at(sx, sy)}${q(x2, y2, x3, 0, w - r, 0)} L${at(r, 0)}${q(c, 0, 0, c, 0, r)} L${at(0, h - r)}${q(0, h - c, c, h, r, h)} L${at(w - r, h)}${q(w - c, h, w, h - c, w, h - r)} L${at(w, bar)} L${at(w * 0.58, bar)}`;
    }
    case 'H': return `${line([0, 0], [0, 1])} ${line([1, 0], [1, 1])} ${line([0, 0.5], [1, 0.5])}`;
    case 'I': return line([0, 0], [0, 1]);
    case 'K': return `${line([0, 0], [0, 1])} ${line([1, 0], [0, 0.6])} ${line([0.36, 0.385], [1, 1])}`;
    case 'L': return line([0, 0], [0, 1], [1, 1]);
    case 'N': return line([0, 1], [0, 0], [1, 1], [1, 0]);
    case 'O':
      return `M${at(r, 0)} L${at(w - r, 0)}${q(w - c, 0, w, c, w, r)} L${at(w, h - r)}${q(w, h - c, w - c, h, w - r, h)} L${at(r, h)}${q(c, h, 0, h - c, 0, h - r)} L${at(0, r)}${q(0, c, c, 0, r, 0)} Z`;
    case 'R': {
      const b = Math.min(w, h * 0.54) / 2;
      const d = b * (1 - K);
      const m = h * 0.54;
      return `M${at(0, h)} L${at(0, 0)} L${at(w - b, 0)}${q(w - d, 0, w, d, w, b)} L${at(w, m - b)}${q(w, m - d, w - d, m, w - b, m)} L${at(0, m)} M${at(w * 0.45, m)} L${at(w, h)}`;
    }
    case 'S': {
      const m = h / 2;
      const b = Math.min(w, m) / 2;
      const d = b * (1 - K);
      return `M${at(w, b)}${q(w, d, w - d, 0, w - b, 0)} L${at(b, 0)}${q(d, 0, 0, d, 0, b)} L${at(0, m - b)}${q(0, m - d, d, m, b, m)} L${at(w - b, m)}${q(w - d, m, w, m + d, w, m + b)} L${at(w, h - b)}${q(w, h - d, w - d, h, w - b, h)} L${at(b, h)}${q(d, h, 0, h - d, 0, h - b)}`;
    }
    case 'T': return `${line([0, 0], [1, 0])} ${line([0.5, 0], [0.5, 1])}`;
    case 'U': return `M${at(0, 0)} L${at(0, h - r)}${q(0, h - c, c, h, r, h)} L${at(w - r, h)}${q(w - c, h, w, h - c, w, h - r)} L${at(w, 0)}`;
    case 'V': return line([0, 0], [0.5, 1], [1, 0]);
    case 'W': return line([0, 0], [0.25, 1], [0.5, 0.15], [0.75, 1], [1, 0]);
    case 'X': return `${line([0, 0], [1, 1])} ${line([1, 0], [0, 1])}`;
    case 'Y': return `${line([0, 0], [0.5, 0.5], [1, 0])} ${line([0.5, 0.5], [0.5, 1])}`;
    case "'": return line([0, 0], [0, 0.22]);
    case '-': return line([0, 0.5], [1, 0.5]);
    default: return '';
  }
}
