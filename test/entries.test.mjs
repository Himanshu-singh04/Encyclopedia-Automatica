import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ROOT, ENTRIES_DIR } from '../scripts/lib/entries.mjs';

test('repository root resolves to a native filesystem path', () => {
  const expectedRoot = fileURLToPath(
    new URL('../', import.meta.url)
  );

  assert.equal(ROOT, expectedRoot);
  assert.ok(isAbsolute(ROOT));
  assert.ok(existsSync(join(ROOT, 'package.json')));
});

test('entries directory resolves correctly', () => {
  assert.equal(ENTRIES_DIR, join(ROOT, 'entries'));
  assert.ok(existsSync(ENTRIES_DIR));
});