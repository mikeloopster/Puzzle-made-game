import {
  BadgeDefinition,
  BadgeId,
  LevelRunSummary,
  PlayerProgress,
  PowerUpType,
  RankInfo,
} from '../types/game';

export const STORAGE_KEY = 'climate_made_puzzle_progress_v1';

export const POWER_UP_COSTS: Record<PowerUpType, number> = {
  fiftyFifty: 15,
  hint: 10,
  shield: 20,
};

export const BASE_POINTS_PER_CORRECT = 100;
export const STARTING_GEMS = 45;
export const QUESTIONS_PER_LEVEL = 15;
export const TOTAL_LEVELS = 5;

export const BADGES: BadgeDefinition[] = [
  {
    id: 'climate_pioneer',
    title: 'Climate Pioneer',
    description: 'Stabilized the Atmosphere in Level 1.',
    color: '#F59E0B',
  },
  {
    id: 'zero_waste_hero',
    title: 'Zero-Waste Hero',
    description: 'Cleared Pollution & Waste Crisis in Level 2.',
    color: '#10B981',
  },
  {
    id: 'canopy_keeper',
    title: 'Canopy Keeper',
    description: 'Restored Rainforest Biodiversity in Level 3.',
    color: '#22C55E',
  },
  {
    id: 'ocean_guardian',
    title: 'Ocean Guardian',
    description: 'Protected Water & Reefs in Level 4.',
    color: '#0EA5E9',
  },
  {
    id: 'clean_grid_architect',
    title: 'Clean Grid Architect',
    description: 'Powered a Sustainable Future in Level 5.',
    color: '#14B8A6',
  },
  {
    id: 'streak_master',
    title: 'Streak Master',
    description: 'Achieved a 7+ answer streak in any level.',
    color: '#F97316',
  },
  {
    id: 'perfect_planet',
    title: 'Perfect Planet',
    description: 'Scored 100% accuracy in a full 15-puzzle level.',
    color: '#38BDF8',
  },
];

export const RANK_THRESHOLDS: Array<{ title: string; minXp: number }> = [
  { title: 'Eco Rookie', minXp: 0 },
  { title: 'Green Scout', minXp: 450 },
  { title: 'Climate Defender', minXp: 1100 },
  { title: 'Earth Guardian', minXp: 2000 },
  { title: 'Planet Architect', minXp: 3200 },
];

export function createInitialProgress(): PlayerProgress {
  return {
    xp: 0,
    gems: STARTING_GEMS,
    unlockedLevel: 1,
    levels: {},
    badges: [],
    muted: false,
  };
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= 7) return 4;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function calculateAnswerPoints(newStreak: number): number {
  const multiplier = getStreakMultiplier(newStreak);
  return BASE_POINTS_PER_CORRECT * multiplier;
}

export function calculateStarRating(accuracyPercent: number, maxStreak: number): number {
  if (accuracyPercent >= 85 || (accuracyPercent >= 80 && maxStreak >= 6)) return 3;
  if (accuracyPercent >= 60) return 2;
  if (accuracyPercent >= 40) return 1;
  return 1; // Completing all 15 educational puzzles guarantees at least 1 star for Eco effort
}

export function calculatePlanetHealth(correctCount: number, totalAnswered: number, totalQuestions = QUESTIONS_PER_LEVEL): number {
  if (totalQuestions <= 0) return 35;
  const baseline = 28;
  const wrongCount = Math.max(0, totalAnswered - correctCount);
  const gain = (correctCount / totalQuestions) * 72;
  const penalty = wrongCount * 2.5;
  return Math.max(10, Math.min(100, Math.round(baseline + gain - penalty)));
}

export function calculateGlobalTempC(planetHealth: number): string {
  // Maps 10% health -> +2.4°C, 100% health -> +1.1°C
  const clamped = Math.max(10, Math.min(100, planetHealth));
  const ratio = (clamped - 10) / 90;
  const temp = 2.4 - ratio * 1.3;
  return `+${temp.toFixed(1)}°C`;
}

export function getRankInfo(xp: number): RankInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let currentIndex = 0;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (safeXp >= RANK_THRESHOLDS[i].minXp) {
      currentIndex = i;
    }
  }
  const current = RANK_THRESHOLDS[currentIndex];
  const next = RANK_THRESHOLDS[currentIndex + 1] ?? null;
  if (!next) {
    return {
      title: current.title,
      minXp: current.minXp,
      nextXp: null,
      progressPercent: 100,
    };
  }
  const span = next.minXp - current.minXp;
  const gained = safeXp - current.minXp;
  const progressPercent = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
  return {
    title: current.title,
    minXp: current.minXp,
    nextXp: next.minXp,
    progressPercent,
  };
}

export function pickFiftyFiftyEliminations(
  correctIndex: number,
  seed = 0
): [number, number] {
  const wrongIndices = [0, 1, 2, 3].filter((i) => i !== correctIndex);
  const start = Math.abs(seed) % wrongIndices.length;
  const first = wrongIndices[start];
  const second = wrongIndices[(start + 1) % wrongIndices.length];
  return first < second ? [first, second] : [second, first];
}

export function canAffordPowerUp(gems: number, type: PowerUpType): boolean {
  return gems >= POWER_UP_COSTS[type];
}

export function getLevelBadgeId(levelId: number): BadgeId {
  switch (levelId) {
    case 1:
      return 'climate_pioneer';
    case 2:
      return 'zero_waste_hero';
    case 3:
      return 'canopy_keeper';
    case 4:
      return 'ocean_guardian';
    default:
      return 'clean_grid_architect';
  }
}

export function applyLevelCompletion(
  prev: PlayerProgress,
  params: {
    levelId: number;
    correctCount: number;
    totalQuestions: number;
    score: number;
    maxStreak: number;
    gemsSpent?: number;
  }
): { nextProgress: PlayerProgress; summary: LevelRunSummary } {
  const { levelId, correctCount, totalQuestions, score, maxStreak } = params;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const stars = calculateStarRating(accuracy, maxStreak);
  const xpEarned = Math.round(correctCount * 35 + stars * 80 + maxStreak * 15);
  const gemsEarned = Math.round(correctCount * 2 + stars * 8);

  const existingRecord = prev.levels[levelId];
  const updatedRecord = {
    stars: Math.max(existingRecord?.stars ?? 0, stars),
    bestScore: Math.max(existingRecord?.bestScore ?? 0, score),
    bestAccuracy: Math.max(existingRecord?.bestAccuracy ?? 0, accuracy),
    completed: true,
  };

  const nextUnlocked = Math.min(
    TOTAL_LEVELS,
    Math.max(prev.unlockedLevel, levelId + 1)
  );
  const nextLevelUnlocked = nextUnlocked > prev.unlockedLevel;

  const candidateBadges: BadgeId[] = [getLevelBadgeId(levelId)];
  if (maxStreak >= 7) candidateBadges.push('streak_master');
  if (accuracy === 100 && totalQuestions >= QUESTIONS_PER_LEVEL) {
    candidateBadges.push('perfect_planet');
  }

  const newlyUnlockedBadges: BadgeId[] = [];
  const mergedBadges = [...prev.badges];
  for (const badge of candidateBadges) {
    if (!mergedBadges.includes(badge)) {
      mergedBadges.push(badge);
      newlyUnlockedBadges.push(badge);
    }
  }

  const nextProgress: PlayerProgress = {
    ...prev,
    xp: prev.xp + xpEarned,
    gems: Math.max(0, prev.gems + gemsEarned),
    unlockedLevel: nextUnlocked,
    levels: {
      ...prev.levels,
      [levelId]: updatedRecord,
    },
    badges: mergedBadges,
  };

  return {
    nextProgress,
    summary: {
      levelId,
      correctCount,
      totalQuestions,
      accuracy,
      score,
      maxStreak,
      stars,
      xpEarned,
      gemsEarned,
      newlyUnlockedBadges,
      nextLevelUnlocked,
    },
  };
}

export function loadProgressFromStorage(storage?: Pick<Storage, 'getItem'>): PlayerProgress {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return createInitialProgress();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      gems: typeof parsed.gems === 'number' && parsed.gems >= 0 ? parsed.gems : STARTING_GEMS,
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' &&
        parsed.unlockedLevel >= 1 &&
        parsed.unlockedLevel <= TOTAL_LEVELS
          ? parsed.unlockedLevel
          : 1,
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgressToStorage(
  progress: PlayerProgress,
  storage?: Pick<Storage, 'setItem'>
): void {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
