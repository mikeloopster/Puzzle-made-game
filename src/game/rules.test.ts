import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLevelCompletion,
  calculateAnswerPoints,
  calculateGlobalTempC,
  calculatePlanetHealth,
  calculateStarRating,
  canAffordPowerUp,
  createInitialProgress,
  getRankInfo,
  getStreakMultiplier,
  loadProgressFromStorage,
  pickFiftyFiftyEliminations,
  saveProgressToStorage,
} from './rules';

test('streak multipliers scale cleanly at thresholds 1, 2, 4, 7', () => {
  assert.equal(getStreakMultiplier(0), 1);
  assert.equal(getStreakMultiplier(1), 1);
  assert.equal(getStreakMultiplier(2), 2);
  assert.equal(getStreakMultiplier(3), 2);
  assert.equal(getStreakMultiplier(4), 3);
  assert.equal(getStreakMultiplier(6), 3);
  assert.equal(getStreakMultiplier(7), 4);
  assert.equal(calculateAnswerPoints(4), 300);
});

test('star rating awards 1 to 3 stars accurately', () => {
  assert.equal(calculateStarRating(93, 5), 3);
  assert.equal(calculateStarRating(80, 6), 3);
  assert.equal(calculateStarRating(67, 2), 2);
  assert.equal(calculateStarRating(47, 1), 1);
});

test('planet health and temperature anomaly respond to answers', () => {
  const startHealth = calculatePlanetHealth(0, 0, 15);
  assert.equal(startHealth, 28);
  assert.equal(calculateGlobalTempC(100), '+1.1°C');
  assert.equal(calculateGlobalTempC(10), '+2.4°C');
  const midHealth = calculatePlanetHealth(10, 10, 15);
  assert.ok(midHealth > startHealth && midHealth < 100);
  assert.equal(calculatePlanetHealth(15, 15, 15), 100);
});

test('rank progression updates smoothly from Eco Rookie to Planet Architect', () => {
  assert.equal(getRankInfo(0).title, 'Eco Rookie');
  assert.equal(getRankInfo(450).title, 'Green Scout');
  assert.equal(getRankInfo(1100).title, 'Climate Defender');
  assert.equal(getRankInfo(2000).title, 'Earth Guardian');
  const maxRank = getRankInfo(3500);
  assert.equal(maxRank.title, 'Planet Architect');
  assert.equal(maxRank.nextXp, null);
  assert.equal(maxRank.progressPercent, 100);
});

test('50/50 filter never eliminates the correct index and eliminates two distinct wrong indices', () => {
  for (let correct = 0; correct < 4; correct++) {
    for (let seed = 0; seed < 5; seed++) {
      const [a, b] = pickFiftyFiftyEliminations(correct, seed);
      assert.notEqual(a, correct);
      assert.notEqual(b, correct);
      assert.notEqual(a, b);
    }
  }
});

test('power-up affordability checks against gem balance', () => {
  assert.equal(canAffordPowerUp(15, 'fiftyFifty'), true);
  assert.equal(canAffordPowerUp(14, 'fiftyFifty'), false);
  assert.equal(canAffordPowerUp(10, 'hint'), true);
  assert.equal(canAffordPowerUp(19, 'shield'), false);
});

test('level completion unlocks next level, updates best records, and awards badges', () => {
  const initial = createInitialProgress();
  const { nextProgress, summary } = applyLevelCompletion(initial, {
    levelId: 1,
    correctCount: 15,
    totalQuestions: 15,
    score: 4800,
    maxStreak: 15,
  });

  assert.equal(summary.stars, 3);
  assert.equal(summary.accuracy, 100);
  assert.equal(summary.nextLevelUnlocked, true);
  assert.equal(nextProgress.unlockedLevel, 2);
  assert.equal(nextProgress.levels[1].bestScore, 4800);
  assert.ok(nextProgress.badges.includes('climate_pioneer'));
  assert.ok(nextProgress.badges.includes('streak_master'));
  assert.ok(nextProgress.badges.includes('perfect_planet'));
});

test('storage helpers serialize and restore progress safely', () => {
  const mem: Record<string, string> = {};
  const mockStorage = {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => {
      mem[k] = v;
    },
  };
  const initial = createInitialProgress();
  initial.xp = 620;
  initial.gems = 80;
  saveProgressToStorage(initial, mockStorage);
  const restored = loadProgressFromStorage(mockStorage);
  assert.equal(restored.xp, 620);
  assert.equal(restored.gems, 80);

  // Corrupted JSON falls back cleanly
  mem['climate_made_puzzle_progress_v1'] = '{broken-json';
  const fallback = loadProgressFromStorage(mockStorage);
  assert.equal(fallback.unlockedLevel, 1);
});
