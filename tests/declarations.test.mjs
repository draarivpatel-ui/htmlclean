import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

for (const [path, entry] of Object.entries(pkg.exports)) {
  if (typeof entry !== 'object' || entry === null) continue;
  test('import and require expose matching declarations for ' + path, async () => {
    assert.equal(typeof entry.import?.types, 'string');
    assert.equal(typeof entry.require?.types, 'string');
    assert.ok(entry.import.types.endsWith('.d.ts'));
    assert.ok(entry.require.types.endsWith('.d.cts'));
    const name = pkg.name + path.slice(1);
    const esm = await import(name);
    const cjs = require(name);
    assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).sort());
    assert.equal(read(entry.require.types), read(entry.import.types).replaceAll('index.js', 'index.cjs'));
  });
}

test('declarations cover every runtime export', () => {
  for (const file of ['./types/index.d.ts', './types/index.d.cts']) {
    const text = read(file);
    assert.match(text, /export declare const DROP_CONTENT_ELEMENTS: ReadonlySet<string>;/);
    assert.match(text, /export declare function decodeReferences\(value: string, inAttribute\?: boolean\): string;/);
    assert.match(text, /export declare function escapeCanonical\(value: string\): string;/);
  }
});
