import React from 'react';
import { ArrowRight, Award, Map, RotateCcw } from 'lucide-react';
import { BADGES, TOTAL_LEVELS } from '../game/rules';
import { LevelConfig, LevelRunSummary } from '../types/game';
import { EcoGemIcon, StarIcon } from './EcoIcons';

interface LevelSummaryModalProps {
  level: LevelConfig;
  summary: LevelRunSummary;
  onReplay: () => void;
  onNextLevel: () => void;
  onWorldMap: () => void;
}

export const LevelSummaryModal: React.FC<LevelSummaryModalProps> = ({
  level,
  summary,
  onReplay,
  onNextLevel,
  onWorldMap,
}) => {
  const hasNextLevel = level.id < TOTAL_LEVELS;
  const unlockedBadgeObjs = BADGES.filter((b) => summary.newlyUnlockedBadges.includes(b.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-complete-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 p-6 sm:p-8 shadow-2xl border border-emerald-200 animate-pop-in">
        <div className="text-center">
          <p className="text-xs font-mono font-semibold text-emerald-700">
            Level {level.id} Complete · {level.subtitle}
          </p>
          <h2 id="level-complete-title" className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            {summary.stars === 3
              ? 'Biome Restored!'
              : summary.stars === 2
              ? 'Strong Eco-Impact!'
              : 'Biome Stabilized'}
          </h2>

          {/* Star Rating Row */}
          <div
            className="mt-4 flex items-center justify-center gap-3"
            aria-label={`Earned ${summary.stars} out of 3 stars`}
          >
            {[1, 2, 3].map((s) => (
              <StarIcon
                key={s}
                filled={s <= summary.stars}
                variant="light"
                className={`w-10 h-10 ${s <= summary.stars ? 'scale-105' : ''}`}
              />
            ))}
          </div>
        </div>

        {/* Mastery Metrics */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 font-mono tabular-nums text-center">
          <div>
            <div className="text-xs font-sans text-slate-600">Accuracy</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{summary.accuracy}%</div>
          </div>
          <div>
            <div className="text-xs font-sans text-slate-600">Eco-Score</div>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">{summary.score}</div>
          </div>
          <div>
            <div className="text-xs font-sans text-slate-600">Eco-XP</div>
            <div className="text-xl font-bold text-amber-600 mt-0.5">+{summary.xpEarned}</div>
          </div>
          <div>
            <div className="text-xs font-sans text-slate-600">Eco-Gems</div>
            <div className="text-xl font-bold text-sky-600 mt-0.5 inline-flex items-center justify-center gap-1">
              <span>+{summary.gemsEarned}</span>
              <EcoGemIcon className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Unlocked Badges */}
        {unlockedBadgeObjs.length > 0 && (
          <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>New Badges Unlocked</span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {unlockedBadgeObjs.map((badge) => (
                <li key={badge.id} className="text-xs text-amber-950 flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: badge.color }}
                    aria-hidden="true"
                  />
                  <span className="font-semibold">{badge.title}:</span>
                  <span>{badge.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          {hasNextLevel && (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Next Level</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Replay Level</span>
          </button>
          <button
            type="button"
            onClick={onWorldMap}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>World Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};
