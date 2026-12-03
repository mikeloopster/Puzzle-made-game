import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PUZZLES, LEVELS } from './puzzles';

test('all 5 levels exist and each has exactly 15 unique valid puzzles (75 total)', () => {
  assert.equal(LEVELS.length, 5);
  const seenIds = new Set<string>();
  const correctSpread = [0, 0, 0, 0];

  for (const level of LEVELS) {
    assert.equal(typeof level.id, 'number');
    const questions = ALL_PUZZLES[level.id];
    assert.ok(Array.isArray(questions), `Missing questions for level ${level.id}`);
    assert.equal(questions.length, 15, `Level ${level.id} should have 15 puzzles`);

    for (const q of questions) {
      assert.ok(!seenIds.has(q.id), `Duplicate question id ${q.id}`);
      seenIds.add(q.id);
      assert.ok(q.prompt.length > 20);
      assert.ok(q.hint.length > 10);
      assert.ok(q.explanation.length > 20);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      correctSpread[q.correctIndex]++;
      const labels = new Set(q.options.map((o) => o.label));
      assert.equal(labels.size, 4, `Duplicate option in ${q.id}`);
    }
  }

  assert.equal(seenIds.size, 75);
  // Every slot A, B, C, D has at least 12 correct answers across the 75 puzzles
  for (const count of correctSpread) {
    assert.ok(count >= 12, `Expected balanced spread, got ${correctSpread.join(',')}`);
  }
});
