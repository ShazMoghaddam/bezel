/**
 * The dots and notes for special days, shared by the calendar and the poster.
 * A marked day is a real button. Hover over it and a small note opens until the mouse
 * leaves; click or tap it, or Tab to it and press Enter, and the note stays open.
 * Escape, another click or moving on closes it.
 */
import { REGIONS } from './special-days.js';
import { esc } from './frame.js';

export const NOTES_CSS = /* css */ `
  .day-btn { all: unset; position: relative; cursor: pointer; }
  .day-btn:focus-visible { outline: 0.6cqw solid var(--_accent); outline-offset: 0.3cqw; border-radius: 50%; }
  .day-btn::after { content: ""; position: absolute; border-radius: 50%; background: var(--_accent); inline-size: var(--dot); aspect-ratio: 1; }
  .note { position: absolute; z-index: 20; left: 0; inline-size: max-content; max-inline-size: calc(100% - 2 * var(--note-in)); padding: 3cqw 4cqw; border-radius: 4cqw; background: var(--_ink); color: var(--_surface);
    box-shadow: 0 2cqw 6cqw -1cqw rgba(0,0,0,.4); font-size: var(--note-fs); line-height: 1.25; font-weight: 650; letter-spacing: 0; transform-origin: var(--ox) var(--oy); animation: note .22s cubic-bezier(.2, 1.2, .4, 1); }
  .note[hidden] { display: none; }
  .note small { display: block; font-size: .74em; font-weight: 500; opacity: .8; }
  .note p { margin: 0; } .note p + p { margin-block-start: 1.4cqw; }
  .note::before { content: ""; position: absolute; left: calc(var(--ox) - 1.4cqw); inline-size: 2.8cqw; aspect-ratio: 1; background: inherit; rotate: 45deg; }
  .note.below::before { inset-block-start: -1.2cqw; } .note.above::before { inset-block-end: -1.2cqw; }
  @keyframes note { from { opacity: 0; scale: .6; } }
`;

/** The label a screen reader hears for a marked day. */
export const dayLabel = (date, list) => `${date}: ${list.map((d) => d.name).join(', ')}`;

/** Wires up a tile's marked days. Call after each render. */
export function bindNotes(el, days, regions) {
  const root = el.shadowRoot;
  const note = root.querySelector('.note');
  if (!note) return;
  const area = note.parentElement;
  let open = null;
  let pinned = false; // opened by a click, so it stays when the mouse leaves
  let timer = 0;
  const close = () => {
    clearTimeout(timer);
    pinned = false;
    open?.setAttribute('aria-expanded', 'false');
    open = null;
    note.hidden = true;
  };
  const show = (btn) => {
    const list = days.get(Number(btn.dataset.day)) ?? [];
    note.innerHTML = list
      .map((d) => `<p>${esc(d.name)}<small>${regions.length > 1 ? d.regions.map((r) => REGIONS[r]).join(' and ') + ' · ' : ''}${esc(btn.dataset.date)}</small></p>`)
      .join('');
    note.hidden = false;
    const a = area.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const below = b.top + b.height / 2 < a.top + a.height / 2;
    // Centre the note on the day, but keep it inside the tile.
    const mid = b.left + b.width / 2 - a.left;
    const margin = a.width * 0.07;
    const left = Math.min(Math.max(mid - note.offsetWidth / 2, margin), a.width - margin - note.offsetWidth);
    note.style.left = `${left}px`;
    note.className = `note ${below ? 'below' : 'above'}`;
    note.style.setProperty('--ox', `${mid - left}px`);
    note.style.setProperty('--oy', below ? '0%' : '100%');
    const gap = a.width * 0.025;
    note.style.top = `${below ? b.bottom - a.top + gap : b.top - a.top - note.offsetHeight - gap}px`;
    btn.setAttribute('aria-expanded', 'true');
    open = btn;
  };
  area.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.day-btn');
    const again = pinned && btn === open;
    if (!btn && e.target.closest?.('.note')) return;
    close();
    if (btn && !again) {
      show(btn);
      pinned = true;
    }
  });
  // Hover is for a mouse; on a touch screen a tap does the job.
  area.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || pinned) return;
    clearTimeout(timer);
    const btn = e.target.closest?.('.day-btn');
    if (btn && btn !== open) {
      close();
      show(btn);
    } else if (!btn && open && !e.target.closest?.('.note')) {
      timer = setTimeout(close, 160); // time to move onto the note itself
    }
  });
  area.addEventListener('pointerleave', () => {
    if (!pinned && open) timer = setTimeout(close, 160);
  });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      close();
    }
  });
  area.addEventListener('focusout', (e) => {
    if (open && !area.contains(e.relatedTarget)) close();
  });
}
