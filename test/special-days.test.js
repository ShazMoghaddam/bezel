// Special days: the dates themselves, and the dots on the calendar and the poster.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { easter, parseRegions, specialDays } from '../src/core/special-days.js';

before(async () => {
  const { window } = parseHTML('<!doctype html><html><body></body></html>');
  for (const key of ['window', 'document', 'customElements', 'HTMLElement', 'CustomEvent', 'Node']) globalThis[key] = window[key];
  globalThis.navigator ??= { language: 'en-GB' };
  await import('../src/index.js');
});

const flush = () => new Promise((r) => setTimeout(r, 0));

/** "month-day" for a named day, or undefined when the region doesn't have it. */
function find(name, year, region) {
  for (let m = 0; m < 12; m++) {
    for (const [d, list] of specialDays(year, m, [region])) if (list.some((x) => x.name === name)) return `${m + 1}-${d}`;
  }
}

test('Easter falls on the published dates', () => {
  const known = { 2024: [2, 31], 2025: [3, 20], 2026: [3, 5], 2027: [2, 28], 2038: [3, 25], 2285: [2, 22] };
  for (const [year, date] of Object.entries(known)) assert.deepEqual(easter(Number(year)), date, year);
});

test('UK and US dates, including the ones that differ', () => {
  assert.equal(find("Mother's Day", 2026, 'uk'), '3-15');
  assert.equal(find("Mother's Day", 2026, 'us'), '5-10');
  assert.equal(find("Father's Day", 2026, 'uk'), '6-21');
  assert.equal(find('Early May bank holiday', 2026, 'uk'), '5-4');
  assert.equal(find('Summer bank holiday', 2026, 'uk'), '8-31');
  assert.equal(find('Remembrance Sunday', 2026, 'uk'), '11-8');
  assert.equal(find('Thanksgiving', 2026, 'us'), '11-26');
  assert.equal(find('Memorial Day', 2026, 'us'), '5-25');
  assert.equal(find('Labor Day', 2026, 'us'), '9-7');
  assert.equal(find('Boxing Day', 2026, 'us'), undefined);
  assert.equal(find('Thanksgiving', 2026, 'uk'), undefined);
});

test('regions: both together share a day, and unknown ones are ignored', () => {
  assert.deepEqual(parseRegions('UK, us'), ['uk', 'us']);
  assert.deepEqual(parseRegions('mars'), []);
  assert.deepEqual(parseRegions(null), []);
  assert.deepEqual(specialDays(2026, 11, ['uk', 'us']).get(25), [{ name: 'Christmas Day', regions: ['uk', 'us'] }]);
});

test('calendar and poster: off by default, then a labelled button on each special day', async () => {
  for (const tag of ['bezel-calendar', 'bezel-poster']) {
    const el = document.createElement(tag);
    el.setAttribute('month', '2026-12');
    el.setAttribute('locale', 'en-GB');
    document.body.append(el);
    await flush();
    assert.equal(el.shadowRoot.querySelector('.day-btn'), null, tag);
    assert.equal(el.getAttribute('role'), 'img');
    el.setAttribute('special-days', 'uk');
    await flush();
    const days = [...el.shadowRoot.querySelectorAll('.day-btn')];
    assert.deepEqual(days.map((b) => Number(b.dataset.day)).sort((a, b) => a - b), [24, 25, 26, 31], tag);
    assert.match(days.find((b) => b.dataset.day === '26').getAttribute('aria-label'), /26 December: Boxing Day$/);
    assert.equal(el.getAttribute('role'), 'group', 'buttons need a group, not a single image');
    el.removeAttribute('special-days');
    await flush();
    assert.equal(el.getAttribute('role'), 'img');
    el.remove();
  }
});
