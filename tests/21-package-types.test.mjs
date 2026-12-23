import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('import and require each get types in their own module format', () => {
  const entry = pkg.exports['.'];
  assert.equal(entry.import.types, './types/index.d.ts');
  assert.equal(entry.require.types, './types/index.d.cts');
  assert.ok(read('types/index.d.ts') === read('types/index.d.cts'), 'types differ, run npm run build');
});

test('version, lockfile and changelog agree', () => {
  assert.equal(JSON.parse(read('package-lock.json')).version, pkg.version);
  assert.match(read('CHANGELOG.md'), new RegExp(`^## ${pkg.version.replaceAll('.', '\\.')}\\b`, 'm'));
});
