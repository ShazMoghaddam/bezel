import { BezelElement, define, FRAMES } from '../core/element.js';
import { handAngles, names, zoned, isValidTimeZone } from '../core/time.js';
import { esc } from '../core/frame.js';
import { handStyle, styledHands, baton, HANDS_CSS } from '../core/hands.js';
import { FACES } from '../faces/index.js';
import { numeral } from '../faces/shared.js';

export { numeral };

/**
 * <bezel-clock>
 *
 * Attributes
 *   variant          numerals | relief | classic | dual | scatter | dots | circles | square | perimeter | grammar
 *                    | tiles | orbit | stretch   (default numerals; from scatter on, they live in src/faces/)
 *   numerals         western | roman | persian      (default western)
 *                    dots and circles also take none (dots: none by default)
 *   palette          dots, circles, scatter, grammar: vibrant | neon | pastel | subtle | spring | summer | autumn | winter
 *   colors           dots, circles, scatter, grammar: your own colours, comma separated
 *   seed             scatter and grammar: a whole number that sets the arrangement
 *   color-by         grammar: word | pos
 *   lines            grammar: any of time, date, week, day
 *   hide-tags        grammar: just the words, no part-of-speech tags
 *   theme            sage | cobalt | ember | graphite | blush | stone | midnight | porcelain | onyx
 *   dark-theme       a theme for dark mode (see README)
 *   second-timezone  classic: a small second dial for another city, e.g. "America/New_York"
 *                    dual: the time on the second dial (default UTC)
 *   second-label     name shown on that dial (default: the city from the time zone)
 *   label            dual only: name shown on the home dial (default: the city from the time zone),
 *                    for cities that share a zone, e.g. timezone="Europe/Berlin" label="Munich"
 *   home             dual only: left | right, the side that shows local time (default right)
 *   hide-labels      dual only: hide the city names
 *   lume             classic and dual: green | blue, glowing numerals
 *   hide-seconds     hide the seconds hand
 *   hide-date        hide the date label
 *   sweep            smooth | tick   (default smooth; tick steps once a second)
 *   hands            modern | lollipop | slender | outline | moon   (default modern)
 *
 * The dual face is landscape (3:2) with two overlapping dials: Roman numerals on the
 * left, Arabic on the right. It defaults to the metal frame.
 */

const VARIANTS = new Set(['numerals', 'relief', 'classic', 'dual', ...Object.keys(FACES)]);
const SCRIPTS = new Set(['western', 'roman', 'persian']);
const DEFAULT_THEME = {
  numerals: 'sage', relief: 'blush', classic: 'porcelain', dual: 'porcelain',
  ...Object.fromEntries(Object.entries(FACES).map(([name, face]) => [name, face.theme])),
};
const LUME = new Set(['green', 'blue']);

/** Hours between two zones at a moment, as a short label: "+5h", "−4h", "+5:30", or "" when equal. */
function zoneOffset(ms, from, to) {
  const wall = (tz) => {
    const z = zoned(ms, tz);
    return Date.UTC(z.year, z.month, z.day, z.hours, z.minutes);
  };
  const mins = Math.round((wall(to) - wall(from)) / 60000);
  if (!mins) return '';
  const sign = mins > 0 ? '+' : '\u2212';
  const h = Math.floor(Math.abs(mins) / 60);
  const m = Math.abs(mins) % 60;
  return `${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : 'h'}`;
}

/** "America/New_York" becomes "New York". */
function cityName(timeZone) {
  return String(timeZone ?? '').split('/').pop().replace(/_/g, ' ');
}

const C = 50; // dial centre in the 100 x 100 viewBox

/** The time zone the viewer's device is set to. */
function deviceZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function hand({ cls, stem, length, width, cx = C, cy = C }) {
  // A thin stem from the hub, then a capsule, like a modern watch hand.
  return `<g class="hand ${cls}">
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - stem}" stroke-width="${Math.max(0.5, width * 0.32)}" />
    <line x1="${cx}" y1="${cy - stem}" x2="${cx}" y2="${cy - length}" stroke-width="${width}" />
  </g>`;
}

function secondHand(length, tail, cx = C, cy = C, width = 0.55) {
  return `<g class="hand second">
    <line x1="${cx}" y1="${cy + tail}" x2="${cx}" y2="${cy - length}" stroke-width="${width}" />
  </g>`;
}

/** Dual face geometry, in its 150 x 100 viewBox: two dials whose centres match the case's round ends. */
const DUAL = { left: { x: 50, y: 50 }, right: { x: 100, y: 50 }, r: 39 };
const DUAL_ROMAN = { 12: 'XII', 10: 'X', 8: 'VIII', 6: 'VI' };

const DEFS = /* svg */ `
<defs>
  <filter id="lift" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
    <feDropShadow dx="0" dy="0.45" stdDeviation="0.55" flood-color="#000" flood-opacity="0.28" />
  </filter>
  <filter id="deboss" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feFlood class="shade" result="shade" />
    <feComposite in="shade" in2="SourceAlpha" operator="out" result="outside" />
    <feOffset in="outside" dx="0.35" dy="0.45" result="shifted" />
    <feGaussianBlur in="shifted" stdDeviation="0.28" result="soft" />
    <feComposite in="soft" in2="SourceAlpha" operator="in" result="inner" />
    <feFlood class="glint" result="glint" />
    <feComposite in="glint" in2="SourceAlpha" operator="in" result="glyph" />
    <feOffset in="glyph" dx="0.28" dy="0.34" result="glintShift" />
    <feGaussianBlur in="glintShift" stdDeviation="0.12" result="glintSoft" />
    <feMerge>
      <feMergeNode in="glintSoft" />
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="inner" />
    </feMerge>
  </filter>
  <filter id="lume" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">
    <feFlood class="lume-glow" /><feComposite in2="SourceAlpha" operator="in" result="shape" />
    <feGaussianBlur in="shape" stdDeviation="0.45" result="near" /><feGaussianBlur in="shape" stdDeviation="1.3" />
    <feMerge><feMergeNode /><feMergeNode in="near" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
</defs>`;

/** Placement of the four big numerals on the numerals face, per script. */
const BIG = {
  western: { size: 52, items: [[12, 49, 45.5], [9, 19.5, 68.5], [3, 80.5, 68.5], [6, 50, 95]] },
  roman: { size: 37, items: [[12, 50, 41], [9, 22, 64.5], [3, 78, 64.5], [6, 50, 92]] },
  persian: { size: 50, items: [[12, 50, 44], [9, 20, 69], [3, 80, 69], [6, 50, 95]] },
};

class BezelClock extends BezelElement {
  static attributes = ['variant', 'numerals', 'hide-seconds', 'hide-date', 'sweep', 'second-timezone', 'second-label', 'label', 'hands', 'home', 'hide-labels', 'lume',
    'palette', 'colors', 'seed', 'color-by', 'lines', 'hide-tags'];

  // `zone` colours the second time zone's hour hand on the dual face.
  // Dual styles: a landscape case whose round ends share their centres with the two dials.
  // Lume: numerals that glow, as on a watch dial; best on dark faces.
  static themes = {
    sage: { surface: '#5C9268', ink: '#0A0C0A', hand: '#FFFFFF', accent: '#E3F4E6', zone: '#0A0C0A' },
    cobalt: { surface: '#2D4BD2', ink: '#F3F5FF', hand: '#FFFFFF', accent: '#FFD43B', zone: '#FFD43B' },
    ember: { surface: '#E25A2C', ink: '#1A0E09', hand: '#FFF6EF', accent: '#FFF6EF', zone: '#1A0E09' },
    graphite: { surface: '#121315', ink: '#F2F2F0', hand: '#F2F2F0', accent: '#FF6B35', zone: '#FF6B35' },
    blush: { surface: '#E7C8C2', ink: '#5A2A26', hand: '#6E2B27', accent: '#E8409E', zone: '#E8409E' },
    stone: { surface: '#D9DADC', ink: '#2B2D31', hand: '#25272B', accent: '#FF5A1F', zone: '#2346D8' },
    midnight: { surface: '#1B1F27', ink: '#E9E3D6', hand: '#E9E3D6', accent: '#FFB547', zone: '#FFB547' },
    porcelain: { surface: '#F4F4F2', ink: '#17181A', hand: '#17181A', accent: '#FF5A1F', zone: '#2440A8' },
    onyx: { surface: '#161719', ink: '#ECECEA', hand: '#D3D6DA', accent: '#FF7A45', zone: '#8EA4FF' },
    // Added with the 2.3 faces, and usable on any of them.
    moss: { surface: '#5E6E58', ink: '#FFFFFF', hand: '#FFFFFF', accent: '#DFFF4F', zone: '#DFFF4F' },
    rose: { surface: '#C24D5E', ink: '#160709', hand: '#160709', accent: '#FFF4EF', zone: '#FFF4EF' },
    // Added with the 2.4 faces.
    clay: { surface: '#1E1B1A', ink: '#F3E7D8', hand: '#F3E7D8', accent: '#FF7F50', zone: '#FF7F50' },
    gallery: { surface: '#0C0C0D', ink: '#F5F5F3', hand: '#D9DBDE', accent: '#FF3B2F', zone: '#FF3B2F' },
    plum: { surface: '#2A1038', ink: '#C9A9D9', hand: '#FFF1E0', accent: '#FFB38A', zone: '#FFB38A' },
    phosphor: { surface: '#060707', ink: '#9DB8AE', hand: '#9DB8AE', accent: '#E6F06A', zone: '#E6F06A' },
  };

  static styles = /* css */ `
    .face { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
    .hand line { stroke: var(--_hand); stroke-linecap: round; }
    .hand.second line { stroke: var(--_accent); }
    .hands { filter: url(#lift); }
    .hub { fill: var(--_hand); }
    .hub-ring { fill: none; stroke: var(--_accent); stroke-width: 0.55; }
    .hub-pin { fill: var(--_surface); }
    ${HANDS_CSS}
    .numeral { font-family: var(--_font); fill: var(--_ink); font-variant-numeric: lining-nums proportional-nums; }
    .s-roman .numeral { letter-spacing: -0.02em; }

    /* numerals */
    .v-numerals .numeral { font-weight: var(--bezel-numeral-weight, 300); letter-spacing: -0.035em; }
    .v-numerals.s-roman .numeral { letter-spacing: -0.06em; }
    .corner-date { position: absolute; z-index: 0; inset-inline-start: calc(7cqw + var(--_safe)); inset-block-end: calc(6.4cqw + var(--_safe));
      font-weight: 650; font-size: 4.3cqw; line-height: 1; letter-spacing: 0.02em; color: var(--_ink); font-family: var(--_font); }

    /* relief */
    .v-relief .numeral { fill: color-mix(in srgb, var(--_surface), #000 5%); filter: url(#deboss); font-weight: 500; letter-spacing: -0.02em; transition: opacity .9s ease, font-size .9s ease; }
    .v-relief .shade { flood-color: color-mix(in srgb, var(--_surface), #000 55%); flood-opacity: .55; }
    .v-relief .glint { flood-color: color-mix(in srgb, var(--_surface), #fff 70%); flood-opacity: .9; }
    .v-relief .date { display: none; }

    /* classic */
    .tick { stroke: var(--_ink); stroke-linecap: round; }
    .tick.minor { stroke-width: 0.35; opacity: .45; }
    .tick.major { stroke-width: 0.9; }
    .v-classic .numeral { font-weight: 560; }
    .v-classic .date { font-weight: 650; fill: var(--_accent); font-size: 3.6px; letter-spacing: 0.08em; }
    /* Second time zone: a recessed sub-dial with hairline ticks and slim tapered hands. */
    .sub .plate { fill: color-mix(in srgb, var(--_surface), var(--_ink) 5%); }
    .sub .rim { fill: none; stroke: color-mix(in srgb, var(--_ink), transparent 82%); stroke-width: 0.22; }
    .sub .well { fill: none; stroke: color-mix(in srgb, #000, transparent 88%); stroke-width: 0.5; }
    .sub .t { stroke: var(--_ink); stroke-width: 0.18; stroke-linecap: round; opacity: .5; }
    .sub .t.M { stroke-width: 0.32; opacity: .85; }
    .sub .arm { fill: var(--_hand); }
    .sub .pin { fill: var(--_hand); }
    .sub .pin-dot { fill: var(--_accent); }
    .sub .city { font-family: var(--_font); font-size: 2.3px; font-weight: 650; letter-spacing: 0.12em; fill: var(--_ink); opacity: .8; }
    .sub .off { font-weight: 550; letter-spacing: 0.04em; opacity: .6; }

    :host([variant="dual"]) { aspect-ratio: var(--bezel-aspect, 3 / 2); --_rim-r: var(--bezel-radius, 33.34cqw);
      --_bezel-pad: var(--bezel-thickness, 1.13cqw); --_metal-pad: var(--bezel-thickness, 2.3cqw); }
    :host([variant="dual"]) .frame--none .screen { border-radius: var(--_rim-r); }
    .v-dual .dot { fill: var(--_ink); }
    .v-dual .numeral { font-weight: 450; letter-spacing: -0.01em; }
    .v-dual .roman { letter-spacing: -0.05em; }
    .v-dual .label { font-family: var(--_font); font-weight: 600; letter-spacing: 0.16em; fill: var(--_ink); fill-opacity: .55; }
    .v-dual .label .off { font-weight: 500; letter-spacing: 0.06em; fill-opacity: .75; }
    .zone .z-hour line { stroke: var(--_zone); }
    .zone .z-hour .lp-arm, .zone .z-hour .sl-arm, .zone .sl-hub, .zone .z-hour.mn-h path, .zone .mn-hub, .zone .lp-pivot, .zone .hub { fill: var(--_zone); }

    .zone .z-hour .ol-arm, .zone .z-hour .ol-stem, .zone .z-hour .mn-ring, .zone .ol-hub { stroke: var(--_zone); }

    :host([lume="green"]) { --_glow: var(--bezel-lume, #49F28E); }
    :host([lume="blue"]) { --_glow: var(--bezel-lume, #4AA6FF); }
    .lume .numeral { fill: color-mix(in srgb, var(--_ink) 70%, var(--_glow)); filter: url(#lume); }
    .lume-glow { flood-color: var(--_glow); flood-opacity: .9; }

    ${Object.values(FACES).map((face) => face.styles).join('')}

    .screen { background:
      radial-gradient(120% 90% at 30% 10%, color-mix(in srgb, var(--_surface), #fff 7%) 0%, var(--_surface) 55%, color-mix(in srgb, var(--_surface), #000 8%) 100%); }
  `;

  #reliefSecond = -1;
  #dateMinute = -1;

  get variant() {
    const v = this.getAttribute('variant');
    return VARIANTS.has(v) ? v : 'numerals';
  }

  get script() {
    const s = this.getAttribute('numerals');
    return SCRIPTS.has(s) ? s : 'western';
  }

  get themeName() {
    const t = this.getAttribute('theme');
    return t && BezelClock.themes[t] ? t : DEFAULT_THEME[this.variant];
  }

  /** The dual face defaults to the metal frame; Orbit to none, a plain round clock; every other face to the black bezel. */
  get frame() {
    const f = this.getAttribute('frame');
    if (FRAMES.has(f)) return f;
    return this.variant === 'dual' ? 'metal' : this.variant === 'orbit' ? 'none' : 'device';
  }

  get secondZone() {
    const tz = this.getAttribute('second-timezone');
    const valid = tz && isValidTimeZone(tz) ? tz : null;
    if (this.variant === 'dual') return valid ?? 'UTC';
    return this.variant === 'classic' ? valid : null;
  }

  /** Dual face: the name on the home dial. */
  get homeLabel() {
    return this.getAttribute('label') || cityName(this.timeZone ?? deviceZone());
  }

  /** Dual face: the side showing local time. */
  get homeSide() {
    return this.getAttribute('home') === 'left' ? 'left' : 'right';
  }

  /** Glowing numerals, on the faces that support them. */
  get lume() {
    const l = this.getAttribute('lume');
    return LUME.has(l) && (this.variant === 'classic' || this.variant === 'dual') ? l : null;
  }

  #centres() {
    const home = DUAL[this.homeSide];
    const away = this.homeSide === 'right' ? DUAL.left : DUAL.right;
    return { home, away };
  }

  get hands() {
    return handStyle(this.getAttribute('hands'));
  }

  get showSeconds() {
    return !this.flag('hide-seconds');
  }

  /** Dots and Circles take numerals="none"; returns the script, "none", or `fallback`. */
  numeralsOrNone(fallback) {
    const s = this.getAttribute('numerals');
    return s === 'none' || SCRIPTS.has(s) ? s : fallback;
  }

  get tickRate() {
    const face = FACES[this.variant];
    if (face?.tickRate) return face.tickRate(this);
    if (!this.showSeconds) return 'second';
    return this.getAttribute('sweep') === 'tick' ? 'second' : 'frame';
  }

  template(z) {
    const v = this.variant;
    if (FACES[v]) return FACES[v].template(this, z);
    if (v === 'dual') return this.#dual();
    const script = this.script;
    let dial = '';

    if (v === 'numerals') {
      const { size, items } = BIG[script];
      dial = `
        <g class="numerals">${items
          .map(([h, x, y]) => `<text class="numeral" x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${numeral(h, script)}</text>`)
          .join('')}</g>
`;
    } else if (v === 'relief') {
      // Numerals follow the ring, but the lower half turns to stay readable (so 6 never reads as 9).
      dial = `<g class="ring">${Array.from({ length: 12 }, (_, i) => {
        const h = i || 12;
        const deg = i * 30;
        const rad = (deg * Math.PI) / 180;
        const x = (C + Math.sin(rad) * 35).toFixed(2);
        const y = (C - Math.cos(rad) * 35).toFixed(2);
        const turn = deg > 90 && deg < 270 ? deg - 180 : deg;
        const text = numeral(h, script);
        // Long Roman numerals (VIII) shrink so they don't crowd their neighbours.
        const scale = script === 'roman' ? Math.min(1, 2 / Math.max(2, text.length)) * 0.95 : 1;
        return `<text class="numeral" data-h="${h}" data-scale="${scale.toFixed(3)}" text-anchor="middle" dominant-baseline="central" font-size="${(15 * scale).toFixed(2)}" transform="rotate(${turn} ${x} ${y})" x="${x}" y="${y}">${text}</text>`;
      }).join('')}</g>`;
    } else {
      const ticks = Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        const r1 = major ? 41 : 43;
        return `<line class="tick ${major ? 'major' : 'minor'}" x1="${C}" y1="${C - r1}" x2="${C}" y2="${C - 45.2}" transform="rotate(${i * 6} ${C} ${C})" />`;
      }).join('');
      const roman = script === 'roman';
      const zone = this.secondZone;
      const nums = Array.from({ length: 12 }, (_, i) => {
        const h = i + 1;
        if (zone && h === 6) return ''; // the second dial takes the 6 o'clock position, as on a watch
        const a = (h * 30 * Math.PI) / 180;
        const r = roman ? 32.5 : 33.5;
        const text = numeral(h, script);
        const size = roman ? Math.min(7.4, 15 / Math.max(2, text.length)) : 8.2;
        return `<text class="numeral" x="${(C + Math.sin(a) * r).toFixed(2)}" y="${(C - Math.cos(a) * r).toFixed(2)}" font-size="${size.toFixed(2)}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
      }).join('');

      let sub = '';
      if (zone) {
        const sx = C;
        const sy = 68;
        const subTicks = Array.from({ length: 12 }, (_, i) => {
          const major = i % 3 === 0;
          return `<line class="t${major ? ' M' : ''}" x1="${sx}" y1="${sy - 7.5}" x2="${sx}" y2="${sy - (major ? 6.1 : 6.75)}" transform="rotate(${i * 30} ${sx} ${sy})" />`;
        }).join('');
        const label = this.getAttribute('second-label') || cityName(zone);
        // Slim tapered hands with a short counterweight, drawn pointing at 12 and turned in update().
        const arm = (cls, length, base, tip) =>
          `<g class="${cls}"><path class="arm" d="${baton(sx, sy + 1.1, length + 1.1, base, tip)}" /></g>`;
        sub = `<g class="sub">
          <circle class="plate" cx="${sx}" cy="${sy}" r="8.6" />
          <circle class="well" cx="${sx}" cy="${sy}" r="8.35" />
          <circle class="rim" cx="${sx}" cy="${sy}" r="8.6" />
          ${subTicks}
          ${arm('sub-hour', 4.3, 0.42, 0.3)}
          ${arm('sub-minute', 6.5, 0.34, 0.22)}
          <circle class="pin" cx="${sx}" cy="${sy}" r="0.75" />
          <circle class="pin-dot" cx="${sx}" cy="${sy}" r="0.32" />
          <text class="city" x="${sx}" y="${sy + 13}" text-anchor="middle">${esc(label.toLocaleUpperCase(this.locale))}<tspan class="off" dx="1.2"></tspan></text>
        </g>`;
      }
      dial = `${ticks}${nums}${sub}<text class="date" x="${C}" y="${zone ? C - 15 : C + 16}" text-anchor="middle"></text>`;
    }

    const heavy = v === 'classic' ? 2.2 : 3.1;
    const classic = v === 'classic';
    const hands = this.hands !== 'modern'
      ? `<g class="hands">${styledHands(this.hands, {
          hour: classic ? 21 : 26,
          minute: classic ? 33.5 : 39,
          second: classic ? 31.5 : 37,
          tail: classic ? 7 : 8,
          weight: (classic ? 1 : 1.12) * (this.hands === 'slender' ? 1.1 : 1),
          seconds: this.showSeconds,
          extra: 'hand',
        })}</g>`
      : `
      <g class="hands">
        ${hand({ cls: 'hour', stem: 6, length: v === 'classic' ? 22 : 27, width: heavy })}
        ${hand({ cls: 'minute', stem: 6, length: v === 'classic' ? 36 : 40, width: heavy })}
        ${this.showSeconds ? secondHand(v === 'classic' ? 42 : 46, 8) : ''}
        <circle class="hub" cx="${C}" cy="${C}" r="1.7" />
        ${this.showSeconds ? `<circle class="hub-ring" cx="${C}" cy="${C}" r="1.15" />` : ''}
        <circle class="hub-pin" cx="${C}" cy="${C}" r="0.55" />
      </g>`;

    const dir = script === 'persian' ? ' direction="ltr"' : '';
    // On the Numerals face the date sits in the corner, as HTML so it can move in when corners get rounder.
    const corner = v === 'numerals' ? '<span class="date corner-date" aria-hidden="true"></span>' : '';
    const lume = this.lume ? ' lume' : '';
    return `${corner}<svg class="face v-${v} s-${script}${lume}" viewBox="0 0 100 100" aria-hidden="true"${dir}>${DEFS}${dial}${hands}</svg>`;
  }

  /** The dual face: two overlapping dials, Roman on the left and Arabic on the right. */
  #dual() {
    const { r: R } = DUAL;
    const { home, away } = this.#centres();
    const homeSide = this.homeSide;
    const awaySide = homeSide === 'right' ? 'left' : 'right';
    const arabic = this.script === 'persian' ? 'persian' : 'western';
    const n = (v) => Number(v.toFixed(2));

    // A ring of 60 dots, bigger at the hours. The second dial's dots stop under the home dial.
    const track = (c, under) => Array.from({ length: 60 }, (_, i) => {
      const a = (i * 6 * Math.PI) / 180;
      const x = c.x + Math.sin(a) * R;
      const y = c.y - Math.cos(a) * R;
      if (under && Math.hypot(x - under.x, y - under.y) < R + 1.6) return '';
      return `<circle class="dot" cx="${n(x)}" cy="${n(y)}" r="${i % 5 ? 0.36 : 0.62}" />`;
    }).join('');

    // Numerals only on each dial's outer half, so they never meet in the overlap.
    const numerals = (c, side) => (side === 'left' ? [12, 10, 8, 6] : [12, 2, 4, 6]).map((h) => {
      const a = ((h % 12) * 30 * Math.PI) / 180;
      const roman = side === 'left';
      const text = roman ? DUAL_ROMAN[h] : numeral(h, arabic);
      return `<text class="numeral${roman ? ' roman' : ''}" x="${n(c.x + Math.sin(a) * (R - 6.6))}" y="${n(c.y - Math.cos(a) * (R - 6.6))}" font-size="${roman ? 4.6 : 5}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
    }).join('');

    // City names sit below each pivot. The second zone's moves a little outwards, clear of the home dial.
    let labels = '';
    if (!this.flag('hide-labels')) {
      const label = (c, name, cls, dx) => {
        const text = name.toLocaleUpperCase(this.locale);
        const size = Math.min(2.55, (2.55 * 13) / Math.max(13, text.length + 3));
        return `<text class="label ${cls}" x="${c.x + dx}" y="${c.y + 13}" font-size="${size.toFixed(2)}" text-anchor="middle">${esc(text)}${cls === 'away' ? '<tspan class="off" dx="0.9"></tspan>' : ''}</text>`;
      };
      labels = label(home, this.homeLabel, 'home', 0)
        + label(away, this.getAttribute('second-label') || cityName(this.secondZone), 'away', awaySide === 'left' ? -6 : 6);
    }

    const style = this.hands;
    const seconds = this.showSeconds;
    const set = (c, classes, withSeconds) => {
      if (style !== 'modern') {
        return styledHands(style, {
          cx: c.x, cy: c.y, classes, seconds: withSeconds, extra: 'hand',
          ...(style === 'slender'
            ? { hour: R * 0.58, minute: R * 0.9, second: R * 0.95, tail: 7, weight: 0.86 }
            : { hour: R * 0.55, minute: R * 0.86, second: R * 0.82, tail: 6, weight: 0.72 }),
        });
      }
      return `${hand({ cls: classes.hour, stem: 4.3, length: R * 0.55, width: 1.8, cx: c.x, cy: c.y })}${hand({ cls: classes.minute, stem: 4.3, length: R * 0.86, width: 1.8, cx: c.x, cy: c.y })}${withSeconds ? secondHand(R * 0.95, 6, c.x, c.y, 0.4) : ''}<circle class="hub" cx="${c.x}" cy="${c.y}" r="1.3" /><circle class="hub-pin" cx="${c.x}" cy="${c.y}" r="0.45" />`;
    };

    const lume = this.lume ? ' lume' : '';
    const dir = arabic === 'persian' ? ' direction="ltr"' : '';
    return `<svg class="face v-dual home-${homeSide}${lume}" viewBox="0 0 150 100" aria-hidden="true"${dir}>${DEFS}${track(home)}${track(away, home)}${numerals(home, homeSide)}${numerals(away, awaySide)}${labels}<g class="hands"><g class="zone">${set(away, { hour: 'z-hour', minute: 'z-minute', second: 'z-second' }, false)}</g>${set(home, { hour: 'hour', minute: 'minute', second: 'second' }, seconds)}</g></svg>`;
  }

  update(z, first) {
    const face = FACES[this.variant];
    if (face) {
      face.update(this, z, first);
      return;
    }
    if (this.variant === 'dual') {
      this.#updateDual(z, first);
      return;
    }
    const smooth = this.tickRate === 'frame';
    const a = handAngles(z, { smooth });
    this.$('.hour')?.setAttribute('transform', `rotate(${a.hour.toFixed(3)} ${C} ${C})`);
    this.$('.minute')?.setAttribute('transform', `rotate(${a.minute.toFixed(3)} ${C} ${C})`);
    this.$('.second')?.setAttribute('transform', `rotate(${a.second.toFixed(3)} ${C} ${C})`);

    if (first || z.minutes !== this.#dateMinute) {
      this.#dateMinute = z.minutes;
      const date = this.$('.date');
      if (date && !this.flag('hide-date')) {
        const wd = names(this.locale).weekdayShort[z.weekday].replace('.', '').toLocaleUpperCase(this.locale);
        const day = this.script === 'persian' ? numeral(z.day, 'persian') : z.day;
        date.textContent = `${wd} ${day}`;
      }
      const zone = this.secondZone;
      if (zone) {
        const s = handAngles(zoned(z.ms, zone), { smooth: false });
        this.$('.sub-hour')?.setAttribute('transform', `rotate(${s.hour.toFixed(2)} ${C} 68)`);
        this.$('.sub-minute')?.setAttribute('transform', `rotate(${s.minute.toFixed(2)} ${C} 68)`);
        const off = this.$('.sub .off');
        if (off) off.textContent = zoneOffset(z.ms, this.timeZone, zone);
      }
    }

    if (this.variant === 'relief' && (first || z.seconds !== this.#reliefSecond)) {
      this.#reliefSecond = z.seconds;
      this.#relief(a.minute);
    }
  }

  #updateDual(z, first) {
    const smooth = this.tickRate === 'frame';
    const { home, away } = this.#centres();
    const turn = (sel, deg, c) => this.$(sel)?.setAttribute('transform', `rotate(${deg.toFixed(3)} ${c.x} ${c.y})`);
    const a = handAngles(z, { smooth });
    turn('.hour', a.hour, home);
    turn('.minute', a.minute, home);
    turn('.second', a.second, home);
    const zone = this.secondZone;
    const b = handAngles(zoned(z.ms, zone), { smooth });
    turn('.z-hour', b.hour, away);
    turn('.z-minute', b.minute, away);
    if (first || z.minutes !== this.#dateMinute) {
      this.#dateMinute = z.minutes;
      const off = this.$('.away .off');
      if (off) off.textContent = zoneOffset(z.ms, this.timeZone, zone);
    }
  }

  /** Numerals near the minute hand rise to full size; the rest recede into the surface. */
  #relief(minuteAngle) {
    const pos = minuteAngle / 30; // in hours, 0..12
    for (const el of this.$$('.numeral')) {
      const h = Number(el.dataset.h) % 12;
      const scale = Number(el.dataset.scale) || 1;
      let d = Math.abs(h - pos);
      d = Math.min(d, 12 - d);
      const t = Math.min(1, Math.max(0, (d - 1.2) / 2.6));
      const ease = t * t * (3 - 2 * t);
      el.style.opacity = (1 - ease).toFixed(3);
      el.setAttribute('font-size', ((16.5 - ease * 5) * scale).toFixed(2));
    }
  }

  describe(z) {
    const fmt = (tz) =>
      new Intl.DateTimeFormat(this.locale, { hour: 'numeric', minute: '2-digit', hour12: this.hour12, timeZone: tz }).format(z.ms);
    const zone = this.secondZone;
    const second = zone ? `, ${fmt(zone)} in ${this.getAttribute('second-label') || cityName(zone)}` : '';
    const home = this.variant === 'dual' ? ` in ${this.homeLabel}` : '';
    return `Clock showing ${fmt(this.timeZone)}${home}${second}`;
  }
}

define('bezel-clock', BezelClock);
export { BezelClock };
