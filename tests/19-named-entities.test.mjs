import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.mjs';

const cjs = createRequire(import.meta.url)('../cjs/index.cjs');

for (const [format, h] of [['esm', esm], ['cjs', cjs]]) {
  test(`${format}: the euro sign and the other missing HTML 4 names are decoded`, () => {
    const names = { euro: '\u20ac', dagger: '\u2020', Dagger: '\u2021', permil: '\u2030', sbquo: '\u201a', bdquo: '\u201e', lsaquo: '\u2039', rsaquo: '\u203a' };
    for (const [name, character] of Object.entries(names)) {
      assert.equal(h.sanitizeHtml(`<p>5 &${name};</p>`), `<p>5 ${character}</p>`);
      assert.equal(h.sanitizeHtml(`<p>5 &${name} x</p>`), `<p>5 &amp;${name} x</p>`);
    }
  });
}
