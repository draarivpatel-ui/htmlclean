import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.mjs';

const cjs = createRequire(import.meta.url)('../cjs/index.cjs');

for (const [format, h] of [['esm', esm], ['cjs', cjs]]) {
  const clean = (input, policy) => {
    const once = h.sanitizeHtml(input, policy);
    assert.equal(h.sanitizeHtml(once, policy), once, `second pass changed ${input}`);
    return once;
  };

  test(`${format}: list items and paragraphs may leave out their end tag`, () => {
    assert.equal(clean('<ul><li>One<li>Two</ul><p>After</p>'), '<ul><li>One</li><li>Two</li></ul><p>After</p>');
    assert.equal(clean('<p>One<p>Two<h2>Three</h2>'), '<p>One</p><p>Two</p><h2>Three</h2>');
    assert.equal(clean('<ul><li><p>One<li><p>Two</ul>x'), '<ul><li><p>One</p></li><li><p>Two</p></li></ul>x');
    assert.equal(clean('<div><p>One</div>Two'), '<div><p>One</p></div>Two');
    assert.equal(clean('<dl><dt>A<dd>B<dt>C<dd>D</dl>x'), '<dl><dt>A</dt><dd>B</dd><dt>C</dt><dd>D</dd></dl>x');
    assert.equal(clean('<p>a<hr>b'), '<p>a</p><hr>b');
    assert.equal(clean('<p>x'.repeat(200)), '<p>x</p>'.repeat(200));
  });

  test(`${format}: nested lists stay nested`, () => {
    assert.equal(clean('<ul><li>A<ul><li>B<li>C</ul><li>D</ul>'),
      '<ul><li>A<ul><li>B</li><li>C</li></ul></li><li>D</li></ul>');
  });

  test(`${format}: table cells and rows may leave out their end tag`, () => {
    assert.equal(clean('<table><tr><td>1<td>2<tr><th>3<td><p>4</table>x'),
      '<table><tr><td>1</td><td>2</td></tr><tr><th>3</th><td><p>4</p></td></tr></table>x');
    assert.equal(clean('<table><thead><tr><th>H<tbody><tr><td>1</table>'),
      '<table><thead><tr><th>H</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>');
    assert.equal(clean('<table><tr><td><table><tr><td>in</table>out</table>'),
      '<table><tr><td><table><tr><td>in</td></tr></table>out</td></tr></table>');
  });

  test(`${format}: other misplaced end tags are still ignored`, () => {
    assert.equal(clean('<b><p>x</b>y</p>z</b>'), '<b><p>xy</p>z</b>');
    assert.equal(clean('<ul><li>a</div></p>b</ul>'), '<ul><li>ab</li></ul>');
    assert.equal(clean('<p><b>x<p>y'), '<p><b>x<p>y</p></b></p>');
    assert.equal(clean('<div><span>x</div>y'), '<div><span>xy</span></div>');
  });

  test(`${format}: nesting that is really deep is still refused`, () => {
    assert.throws(() => h.sanitizeHtml('<div>'.repeat(65)), { code: 'MAX_DEPTH_EXCEEDED' });
    assert.throws(() => h.sanitizeHtml('<ul><li>'.repeat(33)), { code: 'MAX_DEPTH_EXCEEDED' });
  });

  test(`${format}: random markup is stable on the second pass`, () => {
    let state = 1222;
    const next = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return Math.floor((state / 0x100000000) * n); };
    const names = ['p', 'li', 'ul', 'dt', 'dd', 'dl', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'div', 'b', 'a', 'h2', 'hr', 'br', 'span', 'frame', 'caption', 'pre'];
    for (let i = 0; i < 4000; i += 1) {
      let input = '';
      for (let j = 0; j < 1 + next(25); j += 1) input += ['<', '</', '<', 'x<'][next(4)] + names[next(names.length)] + '>';
      clean(input, i % 2 ? undefined : { allowedTags: ['p', 'li', 'ul', 'td', 'tr', 'b', 'table', 'tfoot', 'center'] });
    }
  });
}
