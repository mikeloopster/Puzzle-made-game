import React, { useState } from 'react';
import { Award, Lock, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { LEVELS } from '../data/puzzles';
import { BADGES, getRankInfo } from '../game/rules';
import { PlayerProgress } from '../types/game';
import { EcoGemIcon, StarIcon } from './EcoIcons';
import { EcoLogo } from './EcoLogo';

interface WorldMapHubProps {
  progress: PlayerProgress;
  onSelectLevel: (levelId: number) => void;
  onToggleMute: () => void;
  onResetProgress: () => void;
  onReturnSplash: () => void;
}

export const WorldMapHub: React.FC<WorldMapHubProps> = ({
  progress,
  onSelectLevel,
  onToggleMute,
  onResetProgress,
  onReturnSplash,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const rank = getRankInfo(progress.xp);

  const totalStars = Object.values(progress.levels).reduce((acc, rec) => acc + rec.stars, 0);
  const completedLevels = Object.values(progress.levels).filter((r) => r.completed).length;

  return (
    <div className="min-h-screen w-full bg-[#06211A] text-emerald-50 pb-14">
      {/* Compact Game Hub Bar */}
      <header className="w-full border-b border-emerald-400/15 bg-[#051B15]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onReturnSplash}
            className="flex items-center gap-3 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-emerald-300 rounded-xl p-1"
            aria-label="Return to Climate Made Puzzle title screen"
          >
            <EcoLogo size={44} glow={false} />
            <div>
              <span className="font-display text-lg sm:text-xl font-bold text-white block leading-tight group-hover:text-emerald-300 transition-colors">
                Climate Made Puzzle
              </span>
              <span className="text-xs text-emerald-200/70">World Biome Hub</span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Rank & XP */}
            <div className="min-w-[160px]">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-amber-300">{rank.title}</span>
                <span className="font-mono text-emerald-200/80 tabular-nums">
                  {progress.xp} XP
                </span>
              </div>
              <div className="h-2 w-40 rounded-full bg-emerald-950 border border-emerald-400/20 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.06, rank.progressPercent / 100)})` }}
                />
              </div>
            </div>

            {/* Gems & Stars Readouts (unboxed clean counters) */}
            <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
              <div className="flex items-center gap-1.5" title="Eco-Gems for power-ups">
                <EcoGemIcon className="w-4 h-4" />
                <span className="font-bold text-sky-200">{progress.gems}</span>
                <span className="text-emerald-200/60 text-xs font-sans">Gems</span>
              </div>
              <span className="text-emerald-400/30" aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5" title="Total stars earned">
                <StarIcon filled className="w-4 h-4" />
                <span className="font-bold text-amber-200">{totalStars} / 15</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={progress.muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-emerald-950 border border-emerald-400/25 text-emerald-100 hover:border-emerald-300 cursor-pointer transition-colors"
            >
              {progress.muted ? (
                <VolumeX className="w-5 h-5 text-amber-300" />
              ) : (
                <Volume2 className="w-5 h-5 text-emerald-300" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        {/* Hero Biome Overview + Connected SVG Route Strip */}
        <section className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-emerald-300 tracking-wide mb-1.5">
              360° Eco-Adventure · {completedLevels} of 5 Biomes Restored
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
              Choose a Climate Biome to Heal
            </h1>
          </div>

          {/* Connected SVG World Node Path */}
          <div className="w-full lg:w-[420px] bg-emerald-950/75 border border-emerald-400/20 rounded-2xl p-4">
            <svg viewBox="0 0 380 56" className="w-full h-12" aria-label="Biome progression trail">
              <line x1="28" y1="28" x2="352" y2="28" stroke="#065F46" strokeWidth="4" strokeLinecap="round" />
              <line
                x1="28"
                y1="28"
                x2={28 + ((progress.unlockedLevel - 1) / 4) * 324}
                y2="28"
                stroke="#34D399"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {LEVELS.map((lvl, idx) => {
                const cx = 28 + idx * 81;
                const unlocked = lvl.id <= progress.unlockedLevel;
                const done = progress.levels[lvl.id]?.completed;
                return (
                  <g key={lvl.id}>
                    <circle
                      cx={cx}
                      cy="28"
                      r="14"
                      fill={done ? '#10B981' : unlocked ? '#0EA5E9' : '#063327'}
                      stroke={unlocked ? '#ECFDF5' : '#115E4B'}
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y="33"
                      textAnchor="middle"
                      fill={unlocked ? '#042F2E' : '#6EE7B7'}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {lvl.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* 5 Level Cards Grid (2-over-3 symmetrical layout on desktop) */}
        <section
          aria-label="Climate Puzzle Levels"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5"
        >
          {LEVELS.map((level, index) => {
            const isUnlocked = level.id <= progress.unlockedLevel;
            const record = progress.levels[level.id];
            const stars = record?.stars ?? 0;
            const spanClass = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2';

            return (
              <article
                key={level.id}
                className={`${spanClass} rounded-2xl p-6 border transition-all flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-white text-slate-900 border-emerald-200/80 shadow-lg shadow-black/25 hover:-translate-y-0.5'
                    : 'bg-emerald-950/65 text-emerald-100/60 border-emerald-400/15'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-xs font-mono font-semibold ${
                        isUnlocked ? 'text-emerald-700' : 'text-emerald-300/60'
                      }`}
                    >
                      Level {level.id} · {level.sdgs}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                      {[1, 2, 3].map((s) => (
                        <StarIcon
                          key={s}
                          filled={s <= stars}
                          variant={isUnlocked ? 'light' : 'dark'}
                          className={`w-4 h-4 ${!isUnlocked ? 'opacity-40' : ''}`}
                        />
                      ))}
                    </div>
                  </div>

                  <h2
                    className={`font-display text-xl font-bold leading-snug ${
                      isUnlocked ? 'text-slate-900' : 'text-emerald-100/75'
                    }`}
                  >
                    {level.title}
                  </h2>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isUnlocked ? 'text-slate-600' : 'text-emerald-200/50'
                    }`}
                  >
                    {level.description}
                  </p>
                </div>

                <div
                  className={`mt-6 pt-4 border-t flex items-center justify-between gap-3 ${
                    isUnlocked ? 'border-slate-200/80' : 'border-emerald-400/15'
                  }`}
                >
                  <div className="text-xs font-mono tabular-nums">
                    {record?.completed ? (
                      <span className="text-emerald-700 font-semibold">
                        Best: {record.bestAccuracy}% · {record.bestScore} pts
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-slate-500">15 Interactive Puzzles</span>
                    ) : (
                      <span className="text-emerald-300/50">Complete Level {level.id - 1}</span>
                    )}
                  </div>

                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectLevel(level.id)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-600 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                      <span>{record?.completed ? 'Replay' : 'Start Level'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-label={`Level ${level.id} locked`}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-900/50 text-emerald-200/50 text-sm font-medium cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      <span>Locked</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        {/* Badges Showcase & Reset Controls */}
        <section className="mt-10 pt-8 border-t border-emerald-400/15 flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          <div className="flex-1">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-amber-300" aria-hidden="true" />
              <span>Eco-Badges ({progress.badges.length} / {BADGES.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {BADGES.map((badge) => {
                const earned = progress.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl px-4 py-3 border ${
                      earned
                        ? 'bg-emerald-900/55 border-emerald-400/40 text-white'
                        : 'bg-emerald-950/50 border-emerald-400/10 text-emerald-200/45'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: earned ? badge.color : '#1E463B' }}
                        aria-hidden="true"
                      />
                      <span>{badge.title}</span>
                    </div>
                    <p className="mt-1 text-xs opacity-80">{badge.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-emerald-400/20 text-emerald-200/80 hover:text-white hover:border-emerald-300/40 text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Saved Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-emerald-950 border border-amber-400/40 rounded-xl p-2">
                <span className="text-xs text-amber-200 px-2">Reset all stars & XP?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-900 text-emerald-100 text-xs font-medium hover:bg-emerald-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
