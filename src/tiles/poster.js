import { BezelElement, define } from '../core/element.js';
import { names, parseWeekStart } from '../core/time.js';
import { monthGrid, weekdayOrder, parseMonth } from '../core/calendar.js';
import { esc } from '../core/frame.js';
import { parseRegions, specialDays } from '../core/special-days.js';
import { NOTES_CSS, dayLabel, bindNotes } from '../core/day-notes.js';

/**
 * <bezel-poster>  A wall-calendar month in oversized type, landscape.
 *
 * Attributes
 *   theme           noir | paper | signal | bone
 *   week-start      mon | sun | 0-6   (default: from locale)
 *   month           YYYY-MM to pin a month (default: current)
 *   no-highlight    don't colour today's date
 *   special-days    uk | us | "uk us": a dot beside each special day; click it for its name (off by default)
 *
 * Defaults to frame="none" and a 4:3 shape; set --bezel-aspect to change it.
 */
class BezelPoster extends BezelElement {
  static attributes = ['week-start', 'month', 'no-highlight', 'special-days'];
  static defaultFrame = 'none';
  static defaultTheme = 'noir';
  static themes = {
    noir: { surface: '#000000', ink: '#FFFFFF', accent: '#FF4D2E', rule: 'rgba(255,255,255,.22)' },
    paper: { surface: '#F7F7F5', ink: '#0B0B0B', accent: '#E5322D', rule: 'rgba(0,0,0,.16)' },
    signal: { surface: '#E5322D', ink: '#FFFFFF', accent: '#111111', rule: 'rgba(255,255,255,.3)' },
    bone: { surface: '#E8E4DA', ink: '#1C1B19', accent: '#2346D8', rule: 'rgba(0,0,0,.16)' },
  };

  static styles = /* css */ `
    /* Bezel thickness is a share of the tile's width, and the poster is wider than it is tall.
       Three quarters of the usual width share gives the same bezel as a square tile of the same height. */
    :host { aspect-ratio: var(--bezel-aspect, 4 / 3); --_rim-r: var(--bezel-radius, 4cqw); --_bezel-pad: var(--bezel-thickness, 1.275cqw); --_metal-pad: var(--bezel-thickness, 1.575cqw); }
    .frame--none .screen { border-radius: var(--_rim-r); }
    .p { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr); padding: 4.2cqw 2.4cqw 2.4cqw; overflow: hidden; }
    .title { justify-self: end; font-size: 4cqw; font-weight: 700; letter-spacing: -0.02em; padding-inline-end: 6cqw; margin-block-end: 2cqh; font-variant-numeric: lining-nums; }
    .cols { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); min-block-size: 0; container-type: size; }
    .col { display: grid; grid-template-rows: repeat(var(--rows), minmax(0, 1fr)); border-inline-start: max(1px, 0.14cqw) solid var(--_rule); padding-inline-start: 0.5cqw; min-inline-size: 0; }
    .col:first-child { border-inline-start-color: transparent; }
    .c { font-size: var(--fs); font-weight: 700; line-height: .84; letter-spacing: -0.05em; align-self: end; white-space: nowrap;
         font-variant-numeric: lining-nums proportional-nums; font-feature-settings: "lnum" 1, "pnum" 1; }
    .c.h { letter-spacing: -0.02em; }
    ${NOTES_CSS}
    .p { --dot: 1.1cqw; --note-in: 7cqw; --note-fs: 2.7cqw; }
    .p .note { padding: 1.8cqw 2.4cqw; border-radius: 2cqw; }
    .c .day-btn::after { inset-inline-start: 50%; translate: -50% 0; inset-block-start: 0.86em; }
    .c .day-btn:focus-visible { border-radius: 0.08em; }
    .c.today { color: var(--_accent); }
  `;

  get tickRate() {
    return 'minute';
  }

  template(z) {
    const pinned = parseMonth(this.getAttribute('month'));
    const year = pinned?.year ?? z.year;
    const month = pinned?.month ?? z.month;
    const weekStart = parseWeekStart(this.getAttribute('week-start'), this.locale);
    const n = names(this.locale);
    const weeks = monthGrid(year, month, { weekStart, fillAdjacent: false });
    const rows = weeks.length + 1;
    const highlight = !this.flag('no-highlight') && year === z.year && month === z.month;

    // Size digits by whichever runs out first: row height or column width.
    // The columns box is its own size container, so these units are measured
    // after the title and padding, and the last week can never be cut off.
    const fs = `min(calc(100cqh / ${rows} * 1.08), 12cqw)`;

    const regions = parseRegions(this.getAttribute('special-days'));
    const special = specialDays(year, month, regions);
    const longDate = (day) => new Intl.DateTimeFormat(this.locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(year, month, day));
    const button = (day) => `<button type="button" class="day-btn" data-day="${day}" data-date="${esc(longDate(day))}" aria-expanded="false" aria-label="${esc(dayLabel(longDate(day), special.get(day)))}">${day}</button>`;
    const quiet = regions.length ? '' : ' aria-hidden="true"';

    const cols = weekdayOrder(weekStart)
      .map((dow, ci) => {
        const head = `<span class="c h">${esc(n.weekdayNarrow[dow])}</span>`;
        const cells = weeks
          .map((w) => {
            const c = w[ci];
            if (!c) return '<span class="c"></span>';
            return `<span class="c${highlight && c.day === z.day ? ' today' : ''}">${special.has(c.day) ? button(c.day) : c.day}</span>`;
          })
          .join('');
        return `<div class="col">${head}${cells}</div>`;
      })
      .join('');

    return `<div class="p" style="--rows:${rows};--fs:${fs}"${quiet}>
      <div class="title">${year} ${esc(n.monthLong[month])}</div>
      <div class="cols">${cols}</div>${regions.length ? '<div class="note" role="status" hidden></div>' : ''}
    </div>`;
  }

  /** With special days on, the tile holds buttons, so it can't be a single image to a screen reader. */
  #notes(z) {
    const { year, month } = this.#shown(z);
    const regions = parseRegions(this.getAttribute('special-days'));
    const role = this.getAttribute('role');
    if (regions.length ? role === 'img' : role === 'group') this.setAttribute('role', regions.length ? 'group' : 'img');
    if (regions.length) bindNotes(this, specialDays(year, month, regions), regions);
  }

  #shown(z) {
    const pinned = parseMonth(this.getAttribute('month'));
    return { year: pinned?.year ?? z.year, month: pinned?.month ?? z.month };
  }

  update(z, first) {
    if (first) this.#notes(z);
  }

  describe(z) {
    const pinned = parseMonth(this.getAttribute('month'));
    const label = new Intl.DateTimeFormat(this.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      Date.UTC(pinned?.year ?? z.year, pinned?.month ?? z.month, 15),
    );
    return `Calendar for ${label}`;
  }
}

define('bezel-poster', BezelPoster);
export { BezelPoster };
