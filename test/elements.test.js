// Smoke tests: every element registers, renders into its shadow root,
// labels itself for screen readers and reacts to attribute changes.
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';

before(async () => {
  const { window } = parseHTML('<!doctype html><html><body></body></html>');
  for (const key of ['window', 'document', 'customElements', 'HTMLElement', 'CustomEvent', 'Node']) {
    globalThis[key] = window[key];
  }
  globalThis.navigator ??= { language: 'en-GB' };
  globalThis.fetch = async () => {
    throw new Error('offline in tests');
  };
  console.warn = () => {};
  await import('../src/index.js');
});

// Remove anything a failed test left behind, so live clocks can't keep the process running.
afterEach(() => {
  document.body.innerHTML = '';
});

const flush = () => new Promise((r) => setTimeout(r, 0));

function mount(html) {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host.firstElementChild;
}

test('all five elements are defined', () => {
  for (const tag of ['bezel-clock', 'bezel-calendar', 'bezel-weather', 'bezel-glance', 'bezel-poster']) {
    assert.ok(customElements.get(tag), tag);
  }
});

test('clock renders each variant and labels itself', async () => {
  for (const variant of ['numerals', 'relief', 'classic', 'dual']) {
    const el = mount(`<bezel-clock variant="${variant}" timezone="Europe/London" locale="en-GB"></bezel-clock>`);
    await flush();
    const svg = el.shadowRoot.querySelector('svg.face');
    assert.ok(svg, variant);
    assert.ok(svg.getAttribute('class').includes(`v-${variant}`));
    assert.ok(el.shadowRoot.querySelector('.hour').getAttribute('transform').startsWith('rotate('));
    assert.match(el.getAttribute('aria-label'), /^Clock showing/);
    assert.equal(el.getAttribute('role'), 'img');
    el.remove();
  }
});

test('frame and theme attributes change the markup', async () => {
  const el = mount('<bezel-clock></bezel-clock>');
  await flush();
  assert.ok(el.shadowRoot.querySelector('.frame--device'));
  el.setAttribute('frame', 'none');
  el.setAttribute('theme', 'cobalt');
  await flush();
  assert.ok(el.shadowRoot.querySelector('.frame--none'));
  assert.match(el.shadowRoot.querySelector('style').textContent, /--bezel-surface, #2D4BD2/);
  el.setAttribute('hide-seconds', '');
  await flush();
  assert.equal(el.shadowRoot.querySelector('.second'), null);
  el.remove();
});

test('an author aria-label is kept', async () => {
  const el = mount('<bezel-clock aria-label="Kitchen clock"></bezel-clock>');
  await flush();
  assert.equal(el.getAttribute('aria-label'), 'Kitchen clock');
  el.remove();
});

test('calendar pins a month and marks today only in the current month', async () => {
  const el = mount('<bezel-calendar month="2026-02" week-start="mon" locale="en-GB"></bezel-calendar>');
  await flush();
  const cells = el.shadowRoot.querySelectorAll('.d');
  assert.equal(cells.length, 42);
  assert.equal(cells[0].textContent, '26'); // 1 Feb 2026 is a Sunday; grid starts Monday 26 Jan
  assert.equal(el.shadowRoot.querySelector('.backdrop'), null);
  el.remove();
});

test('poster lays out seven columns', async () => {
  const el = mount('<bezel-poster month="2026-12" week-start="sun" locale="en-GB"></bezel-poster>');
  await flush();
  const cols = el.shadowRoot.querySelectorAll('.col');
  assert.equal(cols.length, 7);
  assert.equal(cols[0].querySelector('.c').textContent, 'S');
  assert.ok(el.shadowRoot.querySelector('.title').textContent.includes('December'));
  el.remove();
});

test('weather uses sample data offline and accepts injected data', async () => {
  const el = mount('<bezel-weather location="Nowhere" units="metric"></bezel-weather>');
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(el.weather.sample, true);
  assert.ok(el.shadowRoot.querySelector('.sample'));
  el.weather = { ...el.weather, sample: false, place: 'Oslo', temperature: -3.4, condition: 'Snow', sky: 'snow' };
  await flush();
  assert.equal(el.shadowRoot.querySelector('.temp').textContent, '-3°');
  assert.ok(el.shadowRoot.querySelector('.snowfall'));
  assert.match(el.getAttribute('aria-label'), /Oslo/);
  el.remove();
});

test('glance shows year progress, then an agenda when given events', async () => {
  const el = mount('<bezel-glance hide-weather locale="en-GB"></bezel-glance>');
  await flush();
  assert.ok(el.shadowRoot.querySelector('.year'));
  const now = Date.now();
  el.events = [
    { title: 'Later', start: now + 3_600_000, end: now + 7_200_000 },
    { title: 'Now-ish', start: now - 60_000, end: now + 60_000 },
    { title: 'Already over', start: now - 7_200_000, end: now - 3_600_000 },
  ];
  await flush();
  const titles = [...el.shadowRoot.querySelectorAll('.ev .what')].map((n) => n.textContent);
  // Events that ended earlier today drop off; events crossing midnight are filtered by day.
  assert.ok(!titles.includes('Already over'));
  assert.ok(titles.includes('Now-ish') || titles.length === 0);
  el.remove();
});

test('invalid events JSON does not throw', async () => {
  const el = mount(`<bezel-glance hide-weather events="{oops"></bezel-glance>`);
  await flush();
  assert.ok(el.shadowRoot.querySelector('.agenda'));
  el.remove();
});

test('clock numerals: Roman uses IIII, Persian uses Persian digits', async () => {
  const roman = mount('<bezel-clock variant="classic" numerals="roman"></bezel-clock>');
  await flush();
  const texts = [...roman.shadowRoot.querySelectorAll('.numeral')].map((n) => n.textContent);
  assert.ok(texts.includes('IIII') && texts.includes('XII'));
  roman.remove();
  const fa = mount('<bezel-clock variant="numerals" numerals="persian"></bezel-clock>');
  await flush();
  assert.equal(fa.shadowRoot.querySelector('.numeral').textContent, '۱۲');
  fa.remove();
});

test('classic clock shows a second time zone dial in place of the 6', async () => {
  const el = mount('<bezel-clock variant="classic" second-timezone="Asia/Tokyo" timezone="Europe/London"></bezel-clock>');
  await flush();
  const city = el.shadowRoot.querySelector('.city');
  assert.ok(city.textContent.startsWith('TOKYO'));
  // Tokyo is always ahead of London, by 8 or 9 hours depending on British Summer Time.
  assert.match(city.querySelector('.off').textContent, /^\+(8|9)h$/);
  assert.ok(el.shadowRoot.querySelector('.sub .arm'), 'slim tapered hands');
  const nums = [...el.shadowRoot.querySelectorAll('.numeral')].map((n) => n.textContent);
  assert.ok(!nums.includes('6'));
  assert.match(el.getAttribute('aria-label'), /in Tokyo/);
  el.remove();
});

test('dark mode: dark-theme, --bezel-dark-* and appearance', async () => {
  const el = mount('<bezel-clock theme="porcelain" dark-theme="midnight"></bezel-clock>');
  await flush();
  const css = () => el.shadowRoot.querySelector('style').textContent;
  // Light colours come from the theme; dark mode prefers --bezel-dark-*, then the dark theme.
  assert.match(css(), /--_surface: var\(--bezel-surface, #F4F4F2\)/);
  assert.match(css(), /prefers-color-scheme: dark\) \{ :host\(:not\(\[appearance="light"\]\)\) \{ --_surface: var\(--bezel-dark-surface, #1B1F27\)/);
  assert.match(css(), /:host\(\[appearance="dark"\]\) \{ --_surface: var\(--bezel-dark-surface, #1B1F27\)/);
  // Without a dark theme, dark mode falls back to the light colour, so nothing changes by default.
  el.removeAttribute('dark-theme');
  await flush();
  assert.match(css(), /--_surface: var\(--bezel-dark-surface, var\(--bezel-surface, #F4F4F2\)\)/);
  assert.equal(el.themeName, 'porcelain');
  assert.ok(!('isNight' in el), 'night-theme is gone');
  el.remove();
});

test('clock hands: lollipop design keeps time, colours and seconds settings', async () => {
  const el = mount('<bezel-clock variant="classic" timezone="Europe/London"></bezel-clock>');
  await flush();
  // The original design is still the default.
  assert.equal(el.shadowRoot.querySelector('.lp'), null);
  assert.ok(el.shadowRoot.querySelector('.hub'));
  el.setAttribute('hands', 'lollipop');
  el.setAttribute('theme', 'midnight');
  await flush();
  const root = el.shadowRoot;
  for (const cls of ['.hour', '.minute', '.second']) {
    assert.match(root.querySelector(cls).getAttribute('transform'), /^rotate\(/, cls);
  }
  assert.ok(root.querySelector('.second circle'), 'seconds hand ends in a dot');
  assert.ok(root.querySelector('.lp-pivot') && root.querySelector('.lp-pin'));
  // Theme is untouched by the switch, and the hands read the shared --_hand variable.
  assert.equal(el.themeName, 'midnight');
  assert.match(root.querySelector('style').textContent, /\.lp-arm, \.lp-pivot \{ fill: var\(--_hand\)/);
  el.setAttribute('hide-seconds', '');
  await flush();
  assert.equal(root.querySelector('.second'), null);
  assert.ok(root.querySelector('.lp-pivot'));
  el.setAttribute('hands', 'nonsense');
  await flush();
  assert.equal(root.querySelector('.lp'), null, 'unknown values fall back to the original hands');
  el.remove();
});

test('glance mini dial supports both hand designs and a hand colour', async () => {
  const el = mount('<bezel-glance hide-weather hands="lollipop"></bezel-glance>');
  await flush();
  const root = el.shadowRoot;
  assert.ok(root.querySelector('.hr.lp') && root.querySelector('.mn.lp') && root.querySelector('.sc.lp-sec'));
  assert.match(root.querySelector('.hr').getAttribute('transform'), /^rotate\(/);
  assert.match(root.querySelector('style').textContent, /--_hand: var\(--bezel-hand, #0F1316\)/);
  el.removeAttribute('hands');
  await flush();
  assert.ok(root.querySelector('.hr.h'));
  el.remove();
});

test('device frame has no light rim outside the black bezel', async () => {
  const el = mount('<bezel-clock></bezel-clock>');
  await flush();
  const css = el.shadowRoot.querySelector('style').textContent;
  const device = /\.frame--device \{([^}]*)\}/.exec(css)[1];
  assert.doesNotMatch(device, /padding|background|inset/);
  assert.match(css, /--_rim-pad: 0px/);
  el.remove();
});

test('weather sky is drawn as SVG for every condition, day and night', async () => {
  const el = mount('<bezel-weather location="Nowhere" units="metric" still></bezel-weather>');
  await new Promise((r) => setTimeout(r, 20));
  const base = { ...el.weather, sample: false, place: 'Oslo', temperature: 4, condition: 'x' };
  const expect = { clear: '.sun', partly: '.clouds', cloudy: '.clouds', fog: '.fog', drizzle: '.rain.light', rain: '.rain', snow: '.snowfall', storm: '.rain' };
  for (const [sky, sel] of Object.entries(expect)) {
    el.weather = { ...base, sky, isDay: true };
    await flush();
    assert.ok(el.shadowRoot.querySelector('svg.art'), `${sky} has svg art`);
    assert.ok(el.shadowRoot.querySelector(`.art ${sel}`), `${sky} draws ${sel}`);
  }
  el.weather = { ...base, sky: 'clear', isDay: false };
  await flush();
  assert.ok(el.shadowRoot.querySelector('.art .moon') && el.shadowRoot.querySelector('.art .stars'));
  assert.equal(el.shadowRoot.querySelector('.art .sun'), null);
  el.remove();
});

test('rounder corners add a safe inset, and the numerals date can follow it', async () => {
  const el = mount('<bezel-clock variant="numerals"></bezel-clock>');
  await flush();
  const css = el.shadowRoot.querySelector('style').textContent;
  assert.match(css, /--_safe: max\(0cqw, calc\(\(var\(--_rim-r\) - 22cqw\)/);
  const date = el.shadowRoot.querySelector('.corner-date');
  assert.ok(date, 'corner date is HTML');
  assert.match(date.textContent, /\d/);
  el.setAttribute('variant', 'classic');
  await flush();
  assert.equal(el.shadowRoot.querySelector('.corner-date'), null);
  el.remove();
});

test('weather and glance words follow the language', async () => {
  const el = mount('<bezel-weather location="Nowhere" units="metric" locale="fr-FR" still></bezel-weather>');
  await new Promise((r) => setTimeout(r, 20));
  el.weather = { ...el.weather, sample: false, condition: 'Partly Cloudy', sky: 'partly', high: 16, low: 9 };
  await flush();
  const text = el.shadowRoot.querySelector('.content').textContent;
  assert.match(text, /Partiellement nuageux/);
  assert.match(text, /Vent/);
  assert.match(text, /H:16° B:9°/);
  el.setAttribute('locale', 'en-GB');
  await flush();
  assert.match(el.shadowRoot.querySelector('.content').textContent, /Partly Cloudy.*Wind|Wind/s);
  el.setAttribute('locale', 'pt-BR'); // not translated: falls back to English
  await flush();
  assert.match(el.shadowRoot.querySelector('.content').textContent, /Humidity/);
  el.remove();
  const g = mount('<bezel-glance hide-weather locale="de-DE"></bezel-glance>');
  await flush();
  assert.match(g.shadowRoot.querySelector('.year').textContent, /Woche \d+/);
  assert.match(g.shadowRoot.querySelector('.year').textContent, /Tag \d+ von 36[56]/);
  g.remove();
});

test('dual clock: two dials, local time at home and the second zone (UTC by default) on the other', async () => {
  const el = mount('<bezel-clock variant="dual" timezone="Europe/London" locale="en-GB"></bezel-clock>');
  await flush();
  const root = el.shadowRoot;
  const svg = root.querySelector('svg.face.v-dual');
  assert.ok(svg);
  assert.equal(svg.getAttribute('viewBox'), '0 0 150 100');
  // Defaults: home on the right, the metal frame, porcelain colours.
  assert.ok(svg.getAttribute('class').includes('home-right'));
  assert.ok(root.querySelector('.frame--metal'));
  assert.equal(el.themeName, 'porcelain');
  // The home dial turns around the right-hand centre; the second zone's hands around the left.
  assert.match(root.querySelector('.hour').getAttribute('transform'), / 100 50\)$/);
  assert.match(root.querySelector('.z-hour').getAttribute('transform'), / 50 50\)$/);
  assert.equal(root.querySelector('.z-second'), null, 'only the home dial has a seconds hand');
  // Roman on the left, Arabic on the right, four numerals each.
  const nums = [...root.querySelectorAll('.numeral')].map((n) => n.textContent);
  assert.deepEqual(nums.sort(), ['12', '2', '4', '6', 'VI', 'VIII', 'X', 'XII'].sort());
  // Labels: the home city, then the second zone with its offset.
  assert.equal(root.querySelector('.label.home').textContent, 'LONDON');
  assert.match(root.querySelector('.label.away').textContent, /^UTC/);
  assert.match(el.getAttribute('aria-label'), /^Clock showing .+ in London, .+ in UTC$/);
  el.remove();
});

test('dual clock: home side, a second zone, hidden labels and hidden seconds', async () => {
  const el = mount('<bezel-clock variant="dual" home="left" timezone="Europe/London" second-timezone="Asia/Tokyo" hide-labels hide-seconds></bezel-clock>');
  await flush();
  const root = el.shadowRoot;
  assert.ok(root.querySelector('svg.face').getAttribute('class').includes('home-left'));
  assert.match(root.querySelector('.hour').getAttribute('transform'), / 50 50\)$/);
  assert.match(root.querySelector('.z-hour').getAttribute('transform'), / 100 50\)$/);
  assert.equal(root.querySelector('.label'), null);
  assert.equal(root.querySelector('.second'), null);
  assert.match(el.getAttribute('aria-label'), /in Tokyo$/);
  // The other dial's dots stop under the home dial, so it has fewer than 60.
  const dots = root.querySelectorAll('.dot').length;
  assert.ok(dots > 60 && dots < 120, `${dots} dots`);
  el.setAttribute('second-timezone', 'Not/AZone');
  await flush();
  assert.match(el.getAttribute('aria-label'), /in UTC$/, 'an invalid zone falls back to UTC');
  el.remove();
});

test('dual clock: label and second-label name cities that share a zone', async () => {
  const el = mount('<bezel-clock variant="dual" timezone="Europe/Berlin" label="Munich" second-timezone="America/Sao_Paulo" second-label="São Paulo"></bezel-clock>');
  await flush();
  const root = el.shadowRoot;
  assert.equal(root.querySelector('.label.home').textContent, 'MUNICH');
  assert.match(root.querySelector('.label.away').textContent, /^SÃO PAULO/);
  assert.match(el.getAttribute('aria-label'), / in Munich, .+ in São Paulo$/);
  // Without a label, the home dial falls back to the zone's own city.
  el.removeAttribute('label');
  await flush();
  assert.equal(root.querySelector('.label.home').textContent, 'BERLIN');
  el.remove();
});

test('dual clock: zone colour, onyx theme and a frame of your choice', async () => {
  const el = mount('<bezel-clock variant="dual" theme="onyx" frame="device" style="--bezel-zone: #ff0066"></bezel-clock>');
  await flush();
  const css = el.shadowRoot.querySelector('style').textContent;
  assert.match(css, /--_zone: var\(--bezel-zone, #8EA4FF\)/);
  assert.match(css, /\.zone \.z-hour line \{ stroke: var\(--_zone\)/);
  assert.ok(el.shadowRoot.querySelector('.frame--device'));
  el.remove();
});

test('slender hands work on every dial', async () => {
  for (const variant of ['numerals', 'classic', 'dual']) {
    const el = mount(`<bezel-clock variant="${variant}" hands="slender"></bezel-clock>`);
    await flush();
    const root = el.shadowRoot;
    assert.ok(root.querySelector('.hour.sl .sl-arm') && root.querySelector('.minute.sl'), variant);
    assert.ok(root.querySelector('.second.sl-sec circle'), `${variant}: seconds counterweight`);
    assert.ok(root.querySelector('.sl-hub') && root.querySelector('.sl-pin'));
    el.remove();
  }
  const glance = mount('<bezel-glance hide-weather hands="slender"></bezel-glance>');
  await flush();
  assert.ok(glance.shadowRoot.querySelector('.hr.sl') && glance.shadowRoot.querySelector('.sc.sl-sec'));
  glance.remove();
});

test('outline and moon hands work on every dial', async () => {
  for (const [hands, arm, hub] of [['outline', '.ol .ol-arm', '.ol-hub'], ['moon', '.mn-h .mn-ring', '.mn-hub']]) {
    for (const variant of ['numerals', 'relief', 'classic', 'dual', 'dots', 'circles', 'square', 'orbit']) {
      const el = mount(`<bezel-clock variant="${variant}" hands="${hands}"></bezel-clock>`);
      await flush();
      const root = el.shadowRoot;
      assert.ok(root.querySelector(`.hour${arm}`) && root.querySelector(`.minute${arm}`) && root.querySelector(hub), `${hands} on ${variant}`);
      assert.match(root.querySelector('.minute').getAttribute('transform'), /^rotate/);
      el.remove();
    }
    const glance = mount(`<bezel-glance hide-weather hands="${hands}"></bezel-glance>`);
    await flush();
    assert.ok(glance.shadowRoot.querySelector(`.hr${arm}`), `${hands} on glance`);
    glance.remove();
  }
});

test('lume makes the numerals glow on the classic and dual faces only', async () => {
  const el = mount('<bezel-clock variant="dual" theme="onyx" lume="blue"></bezel-clock>');
  await flush();
  assert.ok(el.shadowRoot.querySelector('svg.face').getAttribute('class').includes('lume'));
  assert.ok(el.shadowRoot.querySelector('filter#lume'));
  assert.match(el.shadowRoot.querySelector('style').textContent, /:host\(\[lume="blue"\]\) \{ --_glow: var\(--bezel-lume, #4AA6FF\)/);
  el.setAttribute('variant', 'classic');
  await flush();
  assert.ok(el.shadowRoot.querySelector('svg.face').getAttribute('class').includes('lume'));
  el.setAttribute('variant', 'numerals');
  await flush();
  assert.ok(!el.shadowRoot.querySelector('svg.face').getAttribute('class').includes('lume'));
  el.setAttribute('variant', 'classic');
  el.setAttribute('lume', 'purple');
  await flush();
  assert.ok(!el.shadowRoot.querySelector('svg.face').getAttribute('class').includes('lume'), 'unknown colours are ignored');
  el.remove();
});

test('metal frame works on every tile', async () => {
  for (const tag of ['bezel-clock', 'bezel-calendar', 'bezel-poster']) {
    const el = mount(`<${tag} frame="metal"></${tag}>`);
    await flush();
    assert.ok(el.shadowRoot.querySelector('.frame--metal'), tag);
    el.remove();
  }
  const el = mount('<bezel-clock variant="dual" frame="nonsense"></bezel-clock>');
  await flush();
  assert.ok(el.shadowRoot.querySelector('.frame--metal'), 'unknown frames fall back to the face default');
  el.remove();
});
