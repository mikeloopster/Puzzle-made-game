export type ScreenMode = 'splash' | 'hub' | 'puzzle';

export type PuzzleFormat = 'scenario' | 'riddle' | 'system' | 'sorter';

export type BiomeId = 'climate' | 'pollution' | 'forest' | 'water' | 'energy';

export type SceneVisualKey =
  | 'glacier'
  | 'greenhouse'
  | 'smog_city'
  | 'plastic_river'
  | 'ewaste'
  | 'rainforest'
  | 'soil'
  | 'coral_reef'
  | 'watershed'
  | 'solar_wind'
  | 'circular_city';

export type OptionIconKey =
  | 'sun'
  | 'wind'
  | 'leaf'
  | 'water'
  | 'recycle'
  | 'factory'
  | 'car'
  | 'bike'
  | 'tree'
  | 'coral'
  | 'battery'
  | 'bulb'
  | 'shield'
  | 'filter'
  | 'earth'
  | 'compost'
  | 'train'
  | 'heat'
  | 'plastic'
  | 'fish'
  | 'wave'
  | 'soil'
  | 'cloud';

export interface PuzzleOption {
  label: string;
  icon: OptionIconKey;
}

export interface VisualClue {
  leftLabel: string;
  middleLabel: string;
  rightLabel: string;
  threatLabel: string;
}

export interface PuzzleQuestion {
  id: string;
  levelId: number;
  format: PuzzleFormat;
  sceneKey: SceneVisualKey;
  sdgTag: string;
  title: string;
  prompt: string;
  visualClue: VisualClue;
  options: [PuzzleOption, PuzzleOption, PuzzleOption, PuzzleOption];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
}

export type BadgeId =
  | 'climate_pioneer'
  | 'zero_waste_hero'
  | 'canopy_keeper'
  | 'ocean_guardian'
  | 'clean_grid_architect'
  | 'streak_master'
  | 'perfect_planet';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  color: string;
}

export interface LevelConfig {
  id: number;
  biome: BiomeId;
  title: string;
  subtitle: string;
  sdgs: string;
  accentColor: string;
  description: string;
  badgeId: BadgeId;
}

export type PowerUpType = 'fiftyFifty' | 'hint' | 'shield';

export interface LevelRecord {
  stars: number;
  bestScore: number;
  bestAccuracy: number;
  completed: boolean;
}

export interface PlayerProgress {
  xp: number;
  gems: number;
  unlockedLevel: number;
  levels: Record<number, LevelRecord>;
  badges: BadgeId[];
  muted: boolean;
}

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  progressPercent: number;
}

export interface LevelRunSummary {
  levelId: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  score: number;
  maxStreak: number;
  stars: number;
  xpEarned: number;
  gemsEarned: number;
  newlyUnlockedBadges: BadgeId[];
  nextLevelUnlocked: boolean;
}
