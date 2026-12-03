import { LevelConfig, PuzzleOption, PuzzleQuestion } from '../types/game';
import { LEVEL_1_PUZZLES, LEVEL_2_PUZZLES, LEVEL_3_PUZZLES } from './level1to3';
import { LEVEL_4_PUZZLES, LEVEL_5_PUZZLES } from './level4to5';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    biome: 'climate',
    title: 'Climate Change & Global Warming',
    subtitle: 'Atmosphere & Cryosphere',
    sdgs: 'SDG 13 · SDG 7 · SDG 11',
    accentColor: '#F59E0B',
    description:
      'Stabilize greenhouse gases, reverse melting ice-albedo loops, and cool overheated cities across 15 atmospheric puzzles.',
    badgeId: 'climate_pioneer',
  },
  {
    id: 2,
    biome: 'pollution',
    title: 'Pollution & Waste Crisis',
    subtitle: 'Clean Air & Zero-Waste Rivers',
    sdgs: 'SDG 12 · SDG 14 · SDG 3',
    accentColor: '#10B981',
    description:
      'Intercept river plastics, scrub invisible PM2.5 smog, sort recycling streams, and tame toxic e-waste across 15 challenges.',
    badgeId: 'zero_waste_hero',
  },
  {
    id: 3,
    biome: 'forest',
    title: 'Deforestation & Biodiversity Loss',
    subtitle: 'Rainforest Canopy & Soil Web',
    sdgs: 'SDG 15 · SDG 13',
    accentColor: '#22C55E',
    description:
      'Reconnect wildlife corridors, protect tropical flying rivers, rewet peatlands, and revive living topsoil.',
    badgeId: 'canopy_keeper',
  },
  {
    id: 4,
    biome: 'water',
    title: 'Water Scarcity & Ocean Health',
    subtitle: 'Coral Reefs & Watersheds',
    sdgs: 'SDG 6 · SDG 14',
    accentColor: '#0EA5E9',
    description:
      'Cool bleaching coral reefs, design sponge cities, save agricultural freshwater, and restore marine nurseries.',
    badgeId: 'ocean_guardian',
  },
  {
    id: 5,
    biome: 'energy',
    title: 'Clean Energy & Sustainable Future',
    subtitle: 'Renewable Grids & Circular Cities',
    sdgs: 'SDG 7 · SDG 11 · SDG 12',
    accentColor: '#14B8A6',
    description:
      'Balance 24/7 solar and wind grids, architect passive cities, build circular loops, and power a thriving planet.',
    badgeId: 'clean_grid_architect',
  },
];

// Clean deterministic permutation per question index so the correct answer is evenly spread across A/B/C/D
const PERMUTATIONS: Array<[number, number, number, number]> = [
  [0, 1, 2, 3],
  [1, 0, 3, 2],
  [2, 3, 0, 1],
  [3, 2, 1, 0],
  [0, 2, 3, 1],
  [2, 0, 1, 3],
  [1, 3, 0, 2],
  [3, 1, 2, 0],
];

function permuteQuestion(q: PuzzleQuestion, idx: number): PuzzleQuestion {
  const pattern = PERMUTATIONS[(idx + q.levelId) % PERMUTATIONS.length];
  const reordered = pattern.map((origIdx) => q.options[origIdx]) as [
    PuzzleOption,
    PuzzleOption,
    PuzzleOption,
    PuzzleOption,
  ];
  const newCorrect = pattern.indexOf(q.correctIndex) as 0 | 1 | 2 | 3;
  return {
    ...q,
    options: reordered,
    correctIndex: newCorrect,
  };
}

export const ALL_PUZZLES: Record<number, PuzzleQuestion[]> = {
  1: LEVEL_1_PUZZLES.map(permuteQuestion),
  2: LEVEL_2_PUZZLES.map(permuteQuestion),
  3: LEVEL_3_PUZZLES.map(permuteQuestion),
  4: LEVEL_4_PUZZLES.map(permuteQuestion),
  5: LEVEL_5_PUZZLES.map(permuteQuestion),
};

export function getLevelConfig(levelId: number): LevelConfig {
  return LEVELS.find((lvl) => lvl.id === levelId) ?? LEVELS[0];
}

export function getLevelPuzzles(levelId: number): PuzzleQuestion[] {
  return ALL_PUZZLES[levelId] ?? ALL_PUZZLES[1];
}
