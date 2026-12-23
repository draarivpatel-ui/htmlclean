import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.mjs';

const cjs = createRequire(import.meta.url)('../cjs/index.cjs');

for (const [format, h] of [['esm', esm], ['cjs', cjs]]) {
  test(`${format}: a blocked id or name is blocked with spaces around it too`, () => {
    for (const value of [' location', 'location ', '\tlocation', '&#32;location', '\u00a0location', ' document.cookie']) {
      assert.equal(h.sanitizeHtml(`<p id="${value}">x</p>`, { allowId: true }), '<p>x</p>', JSON.stringify(value));
      assert.equal(h.sanitizeHtml(`<a name="${value}">x</a>`, { allowName: true }), '<a>x</a>', JSON.stringify(value));
    }
    assert.equal(h.sanitizeHtml('<p id=" intro ">x</p>', { allowId: true }), '<p id="intro">x</p>');
  });
}
