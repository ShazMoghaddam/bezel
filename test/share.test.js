// Private calendar links: kept out of shared designs, and safe to hand to the Mac widget's shell.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { b64url, designCode } from '../site/share.js';

const SECRET = 'https://calendar.example.com/private-abc123/basic.ics';
const read = (code) => JSON.parse(b64url.decode(code));

test('a shared design leaves out the calendar link and keeps everything else', () => {
  const cfg = { attrs: { theme: 'mist', location: 'Zürich', frame: true, units: '', ics: SECRET }, vars: { accent: '#ff0066', font: '' }, size: 320 };
  const code = designCode('glance', cfg);
  assert.ok(!b64url.decode(code).includes('private-abc123'));
  assert.deepEqual(read(code), { t: 'glance', a: { theme: 'mist', location: 'Zürich', frame: true }, v: { accent: '#ff0066' }, s: 320 });
  assert.equal(cfg.attrs.ics, SECRET, 'the design itself keeps its calendar');
});

test('adding a calendar link does not change the code, so a refresh can recognise the saved design', () => {
  const cfg = { attrs: { theme: 'mist' }, vars: {}, size: 320 };
  assert.equal(designCode('glance', cfg), designCode('glance', { ...cfg, attrs: { ...cfg.attrs, ics: SECRET } }));
});

// The widget is a single JSX file, so take the one function out of its source.
const widget = readFileSync(new URL('../ubersicht/bezel.widget/index.jsx', import.meta.url), 'utf8');
const source = widget.match(/function feedCommand\(ics\) \{[\s\S]*?\n\}/)[0];
const feedCommand = new Function(`${source}; return feedCommand;`)();

/** What curl would be given as its address, using a stand-in for curl in a real shell. */
const addressSeen = (ics) => execFileSync('sh', ['-c', `curl() { for a; do :; done; printf %s "$a"; }; ${feedCommand(ics)}`], { encoding: 'utf8' });

test('the Mac widget passes any calendar address to curl as plain text', () => {
  for (const nasty of ['https://x.test/$(echo hacked)', 'https://x.test/`echo hacked`', "https://x.test/'; echo hacked; '", 'https://x.test/"; echo hacked; "', 'https://x.test/a\\$HOME&b=1|c']) {
    assert.equal(addressSeen(nasty), nasty);
  }
});

test('the Mac widget turns webcal links into https', () => {
  assert.equal(addressSeen('webcal://x.test/me.ics?a=1&b=2'), 'https://x.test/me.ics?a=1&b=2');
});
