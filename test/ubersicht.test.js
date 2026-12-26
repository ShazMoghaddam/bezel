// The Mac widget, built the way Übersicht builds it: JSX becomes calls to a function named html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform } from 'esbuild';

const source = readFileSync(new URL('../ubersicht/bezel.widget/index.jsx', import.meta.url), 'utf8');

/** Builds the widget from its source, with stand-ins for what Übersicht provides. */
async function load(text, run = async () => '') {
  const { code } = await transform(text, { loader: 'jsx', jsxFactory: 'html', format: 'cjs' });
  const html = (type, props) => ({ type, props });
  const module = { exports: {} };
  new Function('html', 'module', 'exports', 'require', code)(html, module, module.exports, () => ({ run }));
  return module.exports;
}

test('the Mac widget draws every tile in Übersicht', async () => {
  const { className, render } = await load(source);
  const { type, props } = render();
  assert.equal(type, 'div');
  for (const tag of ['bezel-clock', 'bezel-weather', 'bezel-glance']) {
    assert.ok(props.dangerouslySetInnerHTML.__html.includes(`<${tag} `), tag);
  }

  // Übersicht places the widget absolutely, so without a size it is 0 wide and the tiles shrink to nothing.
  assert.match(className, /width: 100%/);
  assert.match(className, /height: 100%/);
});

test('the Mac widget waits for its tile before loading the calendar', async (t) => {
  t.mock.method(globalThis, 'setInterval', () => 0);
  const saved = { document: globalThis.document, customElements: globalThis.customElements };
  t.after(() => Object.assign(globalThis, saved));

  let looks = 0;
  const tile = {};
  const filled = new Promise((resolve) => Object.defineProperty(tile, 'icsText', { set: resolve }));
  globalThis.customElements = { whenDefined: async () => {} };
  globalThis.document = {
    // The library is already loaded, and the tile isn't drawn the first two times it's looked for.
    querySelector: (selector) => (selector.startsWith('script') ? {} : ++looks > 2 ? tile : null),
  };

  const withCalendar = source.replace("ics: ''", "ics: 'https://calendar.example.com/me.ics'");
  const { init } = await load(withCalendar, async () => 'BEGIN:VCALENDAR');
  init();
  assert.equal(await filled, 'BEGIN:VCALENDAR');
});
