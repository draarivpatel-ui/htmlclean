import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.mjs';

const cjs = createRequire(import.meta.url)('../cjs/index.cjs');

for (const [format, h] of [['esm', esm], ['cjs', cjs]]) {
  test(`${format}: the page after a frame tag is kept`, () => {
    assert.equal(h.sanitizeHtml('before<frame src="x">after<p>more</p>'), 'beforeafter<p>more</p>');
    assert.equal(h.sanitizeHtml('a<frame/>b'), 'ab');
    assert.equal(h.stripHtml('a<frame src=x><p>b</p>'), 'ab');
    assert.equal(h.sanitizeHtml('a<frame>hidden</frame>b'), 'ab');
    assert.equal(h.sanitizeHtml('<frame src="javascript:alert(1)">', { allowedTags: ['frame'] }), '');
  });
}
