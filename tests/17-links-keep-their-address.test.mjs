import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.mjs';

const cjs = createRequire(import.meta.url)('../cjs/index.cjs');

for (const [format, h] of [['esm', esm], ['cjs', cjs]]) {
  const link = (href, policy) => {
    const once = h.sanitizeHtml(`<a href="${href}">x</a>`, policy);
    assert.equal(h.sanitizeHtml(once, policy), once, `second pass changed ${href}`);
    const match = /^<a(?: href="([^"]*)")?>x<\/a>$/.exec(once);
    assert.ok(match, once);
    return match[1] === undefined ? null : match[1];
  };

  test(`${format}: a space inside a link is encoded, not deleted`, () => {
    assert.equal(link('/my file.pdf'), '/my%20file.pdf');
    assert.equal(link('mailto:a@b.example?subject=Hello World'), 'mailto:a@b.example?subject=Hello%20World');
    assert.equal(link('  \n https://x.example/a b \t'), 'https://x.example/a%20b');
    assert.equal(link('https://x.example/a\n b'), 'https://x.example/a%20b');
    assert.equal(link('//x.example/a b', { allowProtocolRelative: true }), 'https://x.example/a%20b');
  });

  test(`${format}: a query parameter that looks like an entity name is kept`, () => {
    assert.equal(link('?a=1&copy=2'), '?a=1&amp;copy=2');
    assert.equal(link('?a=1&amp;copy=2&amp;reg=3'), '?a=1&amp;copy=2&amp;reg=3');
    assert.equal(link('?a=1&copyright'), '?a=1&amp;copyright');
    assert.equal(link('/&copy;/x?y=&eacute;'), '/\u00a9/x?y=\u00e9');
    assert.equal(link('?a=&amp;amp;amp;amp;'), '?a=&amp;amp;amp;amp;');
  });

  test(`${format}: other attributes read entities by the attribute rules`, () => {
    assert.equal(h.sanitizeHtml('<a title="a&copy=2 &copy; &copy 2026">x</a>'), '<a title="a&amp;copy=2 \u00a9 \u00a9 2026">x</a>');
    assert.equal(h.sanitizeHtml('<p>&copy=2 &copy2026</p>'), '<p>\u00a9=2 \u00a92026</p>');
  });

  test(`${format}: spaces and entities do not hide a scheme`, () => {
    for (const href of [
      'java script:alert(1)', ' javascript:alert(1)', 'javascript :alert(1)', 'd ata:text/html,x', 'ht tps://x.example/',
      'javascript&#58alert(1)', 'javascript&amp;colon;alert(1)', 'javascript&amp;#58;alert(1)', '&#106;avascript&colon;alert(1)',
      'jav&#x09;ascript:alert(1)', 'java&NewLine;script:alert(1)', '&amp;#106;avascript:alert(1)', '/ /x.example&bsol;y',
    ]) assert.equal(link(href), null, href);
  });
}
