import test from 'node:test';
import assert from 'node:assert/strict';
import { compareFilenames } from '../src/lib/filename-order.mjs';
test('numeric prefixes control ordering across all session folders', () => {
  const names = ['A/10-ending.jpg','B/2-middle.jpg','Z/001-opening.jpg'];
  assert.deepEqual(names.sort(compareFilenames), ['Z/001-opening.jpg','B/2-middle.jpg','A/10-ending.jpg']);
});
test('duplicate basenames and case variants have deterministic ordering', () => {
  const names = ['Z/001.JPG','B/001.jpg','A/001.jpg','a/001.JPG'];
  assert.deepEqual([...names].sort(compareFilenames), [...names].reverse().sort(compareFilenames));
});
