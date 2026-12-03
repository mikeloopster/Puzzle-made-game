import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  Flame,
  Lightbulb,
  Pause,
  Shield,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { getLevelConfig, getLevelPuzzles } from '../data/puzzles';
import {
  POWER_UP_COSTS,
  calculateAnswerPoints,
  calculateGlobalTempC,
  calculatePlanetHealth,
  canAffordPowerUp,
  getStreakMultiplier,
  pickFiftyFiftyEliminations,
} from '../game/rules';
import { LevelRunSummary, PowerUpType, PuzzleFormat } from '../types/game';
import { EcoGemIcon, OptionIcon } from './EcoIcons';
import { EcoSceneCanvas } from './EcoSceneCanvas';
import { LevelSummaryModal } from './LevelSummaryModal';
import { PauseModal } from './PauseModal';

interface PuzzleStageProps {
  levelId: number;
  gems: number;
  muted: boolean;
  onSpendGems: (amount: number) => void;
  onToggleMute: () => void;
  onPlaySound: (
    kind: 'click' | 'correct' | 'wrong' | 'powerup' | 'complete',
    streak?: number
  ) => void;
  onCompleteLevel: (result: {
    levelId: number;
    correctCount: number;
    totalQuestions: number;
    score: number;
    maxStreak: number;
  }) => LevelRunSummary;
  onExitToMap: () => void;
  onAdvanceNextLevel: (nextLevelId: number) => void;
}

const FORMAT_LABELS: Record<PuzzleFormat, string> = {
  scenario: 'Visual Eco-Scenario',
  riddle: 'Climate Logic Riddle',
  system: 'Fix-the-System',
  sorter: 'Impact Sorter',
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PuzzleStage: React.FC<PuzzleStageProps> = ({
  levelId,
  gems,
  muted,
  onSpendGems,
  onToggleMute,
  onPlaySound,
  onCompleteLevel,
  onExitToMap,
  onAdvanceNextLevel,
}) => {
  const level = useMemo(() => getLevelConfig(levelId), [levelId]);
  const questions = useMemo(() => getLevelPuzzles(levelId), [levelId]);

  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [shieldSavedMessage, setShieldSavedMessage] = useState(false);
  const [healPulseCount, setHealPulseCount] = useState(0);
  const [paused, setPaused] = useState(false);
  const [summary, setSummary] = useState<LevelRunSummary | null>(null);
  const [shakeWrong, setShakeWrong] = useState(false);

  const resetRunState = useCallback(() => {
    setQIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setSelectedIdx(null);
    setEliminatedIndices([]);
    setHintRevealed(false);
    setShieldActive(false);
    setShieldSavedMessage(false);
    setHealPulseCount(0);
    setPaused(false);
    setSummary(null);
    setShakeWrong(false);
  }, []);

  useEffect(() => {
    resetRunState();
  }, [levelId, resetRunState]);

  // Mirror paused / gameover state onto document.body.dataset.state
  useEffect(() => {
    if (summary) {
      document.body.dataset.state = 'gameover';
    } else if (paused) {
      document.body.dataset.state = 'paused';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [paused, summary]);

  const currentQuestion = questions[qIndex];
  const isAnswered = selectedIdx !== null;
  const isCorrectSelection = isAnswered && selectedIdx === currentQuestion.correctIndex;

  const planetHealth = calculatePlanetHealth(correctCount, answeredCount, questions.length);
  const globalTemp = calculateGlobalTempC(planetHealth);
  const multiplier = getStreakMultiplier(streak);

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (isAnswered || paused || summary) return;
      if (eliminatedIndices.includes(optIdx)) return;

      setSelectedIdx(optIdx);
      setAnsweredCount((c) => c + 1);

      if (optIdx === currentQuestion.correctIndex) {
        const nextStreak = streak + 1;
        const pts = calculateAnswerPoints(nextStreak);
        setScore((s) => s + pts);
        setStreak(nextStreak);
        setMaxStreak((m) => Math.max(m, nextStreak));
        setCorrectCount((c) => c + 1);
        setHealPulseCount((h) => h + 1);
        setShieldSavedMessage(false);
        onPlaySound('correct', nextStreak);
      } else {
        setShakeWrong(true);
        setTimeout(() => setShakeWrong(false), 320);
        if (shieldActive) {
          setShieldActive(false);
          setShieldSavedMessage(true);
        } else {
          setStreak(0);
          setShieldSavedMessage(false);
        }
        onPlaySound('wrong');
      }
    },
    [
      isAnswered,
      paused,
      summary,
      eliminatedIndices,
      currentQuestion.correctIndex,
      streak,
      shieldActive,
      onPlaySound,
    ]
  );

  const handleNextPuzzle = useCallback(() => {
    if (!isAnswered) return;
    if (qIndex + 1 >= questions.length) {
      const resultSummary = onCompleteLevel({
        levelId,
        correctCount,
        totalQuestions: questions.length,
        score,
        maxStreak,
      });
      setSummary(resultSummary);
      onPlaySound('complete');
      return;
    }

    onPlaySound('click');
    setQIndex((idx) => idx + 1);
    setSelectedIdx(null);
    setEliminatedIndices([]);
    setHintRevealed(false);
    setShieldSavedMessage(false);
  }, [
    isAnswered,
    qIndex,
    questions.length,
    onCompleteLevel,
    levelId,
    correctCount,
    score,
    maxStreak,
    onPlaySound,
  ]);

  const handleUsePowerUp = (type: PowerUpType) => {
    if (isAnswered || paused || summary) return;
    if (!canAffordPowerUp(gems, type)) return;

    if (type === 'fiftyFifty') {
      if (eliminatedIndices.length > 0) return;
      const toRemove = pickFiftyFiftyEliminations(currentQuestion.correctIndex, qIndex + score);
      setEliminatedIndices(toRemove);
      onSpendGems(POWER_UP_COSTS.fiftyFifty);
      onPlaySound('powerup');
    } else if (type === 'hint') {
      if (hintRevealed) return;
      setHintRevealed(true);
      onSpendGems(POWER_UP_COSTS.hint);
      onPlaySound('powerup');
    } else if (type === 'shield') {
      if (shieldActive) return;
      setShieldActive(true);
      onSpendGems(POWER_UP_COSTS.shield);
      onPlaySound('powerup');
    }
  };

  // Keyboard shortcuts: 1-4 answer, Enter/Space next puzzle, Esc/P pause, M mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onToggleMute();
        return;
      }
      if (paused) return;

      if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
      } else if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextPuzzle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [summary, paused, isAnswered, handleSelectOption, handleNextPuzzle, onToggleMute]);

  return (
    <div className="min-h-screen w-full bg-[#06211A] text-emerald-50 flex flex-col">
      {/* Top Game HUD */}
      <header className="w-full border-b border-emerald-400/15 bg-[#051B15]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setPaused(true)}
              aria-label="Pause game"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-emerald-950 border border-emerald-400/25 text-emerald-100 hover:border-emerald-300 cursor-pointer transition-colors shrink-0"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="text-xs font-mono text-emerald-300">
                Level {level.id} · Puzzle{' '}
                <span className="font-bold text-white tabular-nums">
                  {qIndex + 1} / {questions.length}
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
                {level.title}
              </h1>
            </div>
          </div>

          {/* Score, Streak Multiplier, Gems, Mute */}
          <div className="flex items-center gap-4 sm:gap-6 font-mono tabular-nums">
            <div className="text-right">
              <div className="text-[11px] font-sans text-emerald-200/70">Eco-Score</div>
              <div className="text-base sm:text-lg font-bold text-white">{score}</div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-sans text-emerald-200/70">Streak</div>
              <div className="text-base sm:text-lg font-bold text-amber-300 inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>{streak}</span>
                <span className="text-xs text-amber-200/90">×{multiplier}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-sans text-emerald-200/70">Eco-Gems</div>
              <div className="text-base sm:text-lg font-bold text-sky-300 inline-flex items-center gap-1">
                <EcoGemIcon className="w-4 h-4" />
                <span>{gems}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-emerald-950 border border-emerald-400/25 text-emerald-100 hover:border-emerald-300 cursor-pointer transition-colors"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-amber-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Playfield Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Live Eco-Scenario Canvas + Planet Health */}
        <div className="lg:col-span-4 order-1">
          <div className="rounded-2xl bg-[#092C23] border border-emerald-400/20 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-emerald-200">
                Live Biome Monitor
              </span>
              <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                Temp {globalTemp}
              </span>
            </div>

            <EcoSceneCanvas
              sceneKey={currentQuestion.sceneKey}
              planetHealth={planetHealth}
              healPulseCount={healPulseCount}
              paused={paused}
            />

            {/* Planet Health Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-emerald-100/85 font-medium">Planet Health</span>
                <span className="font-mono font-bold text-emerald-300 tabular-nums">
                  {planetHealth}% · {planetHealth >= 75 ? 'Thriving' : planetHealth >= 45 ? 'Recovering' : 'Stressed'}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-emerald-950 border border-emerald-400/20 overflow-hidden">
                <div
                  className={`h-full transition-transform duration-300 origin-left ${
                    planetHealth >= 70
                      ? 'bg-emerald-400'
                      : planetHealth >= 45
                      ? 'bg-sky-400'
                      : 'bg-amber-400'
                  }`}
                  style={{ transform: `scaleX(${planetHealth / 100})` }}
                />
              </div>
            </div>

            {/* Level Progress Dots */}
            <div className="mt-4 pt-3 border-t border-emerald-400/15">
              <div className="flex items-center justify-between text-[11px] text-emerald-200/70 mb-2">
                <span>Level Progress</span>
                <span className="font-mono tabular-nums">
                  {correctCount} solved cleanly
                </span>
              </div>
              <div className="grid grid-cols-15 gap-1" aria-hidden="true">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className={`h-1.5 rounded-full ${
                      idx < qIndex
                        ? 'bg-emerald-400'
                        : idx === qIndex
                        ? 'bg-amber-300'
                        : 'bg-emerald-950 border border-emerald-400/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Power-Ups & Lifelines Panel (below puzzle on mobile, below monitor on desktop) */}
        <div className="lg:col-span-4 order-3 rounded-2xl bg-[#092C23] border border-emerald-400/20 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-emerald-100">Eco Power-Ups</span>
            <span className="text-xs font-mono text-sky-300 tabular-nums">
              {gems} Gems Ready
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleUsePowerUp('fiftyFifty')}
              disabled={
                isAnswered ||
                eliminatedIndices.length > 0 ||
                !canAffordPowerUp(gems, 'fiftyFifty')
              }
              className="min-h-[54px] p-2 rounded-xl border border-emerald-400/25 bg-emerald-950/90 hover:border-sky-300 disabled:opacity-40 disabled:cursor-not-allowed text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5"
            >
              <Filter className="w-4 h-4 text-sky-300" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-white">50/50</span>
              <span className="text-[10px] font-mono text-sky-200">
                {POWER_UP_COSTS.fiftyFifty} Gems
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleUsePowerUp('hint')}
              disabled={
                isAnswered || hintRevealed || !canAffordPowerUp(gems, 'hint')
              }
              className="min-h-[54px] p-2 rounded-xl border border-emerald-400/25 bg-emerald-950/90 hover:border-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5"
            >
              <Lightbulb className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-white">Eco-Hint</span>
              <span className="text-[10px] font-mono text-amber-200">
                {POWER_UP_COSTS.hint} Gems
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleUsePowerUp('shield')}
              disabled={
                isAnswered || shieldActive || !canAffordPowerUp(gems, 'shield')
              }
              className="min-h-[54px] p-2 rounded-xl border border-emerald-400/25 bg-emerald-950/90 hover:border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5"
            >
              <Shield className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-white">
                {shieldActive ? 'Armed' : 'Shield'}
              </span>
              <span className="text-[10px] font-mono text-emerald-200">
                {POWER_UP_COSTS.shield} Gems
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Puzzle Card */}
        <section
          aria-label="Active Eco Puzzle"
          className={`lg:col-span-8 lg:row-span-2 order-2 rounded-2xl bg-white text-slate-900 p-5 sm:p-7 shadow-xl border border-emerald-200 ${
            shakeWrong ? 'animate-shake-light' : ''
          }`}
        >
          {/* Clean Unboxed Metadata Strip (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2 font-medium">
              <span className="text-emerald-700 font-semibold">
                {FORMAT_LABELS[currentQuestion.format]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.sdgTag}</span>
            </div>
            {shieldActive && (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Streak Shield Active</span>
              </span>
            )}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2 leading-tight">
            {currentQuestion.title}
          </h2>

          {/* Interactive Cause-Effect / System Diagram Strip */}
          <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2 text-slate-700">
                <span className="font-semibold text-slate-900">
                  {currentQuestion.visualClue.leftLabel}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span
                  className={`font-semibold ${
                    isCorrectSelection ? 'text-emerald-700' : 'text-sky-700'
                  }`}
                >
                  {currentQuestion.visualClue.middleLabel}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span
                  className={`font-semibold ${
                    isCorrectSelection ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {currentQuestion.visualClue.rightLabel}
                </span>
              </div>
              <span
                className={`font-semibold ${
                  isCorrectSelection ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isCorrectSelection
                  ? 'System Stabilized'
                  : `Factor: ${currentQuestion.visualClue.threatLabel}`}
              </span>
            </div>
          </div>

          {/* Main Puzzle Question Prompt */}
          <p className="mt-5 text-base sm:text-lg text-slate-800 leading-relaxed font-medium">
            {currentQuestion.prompt}
          </p>

          {/* Optional Revealed Eco-Hint */}
          {hintRevealed && (
            <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5 animate-pop-in">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-bold">Eco-Hint: </span>
                <span>{currentQuestion.hint}</span>
              </div>
            </div>
          )}

          {/* 4 Interactive Choice Cards */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.options.map((option, idx) => {
              const isEliminated = eliminatedIndices.includes(idx);
              const isThisCorrect = idx === currentQuestion.correctIndex;
              const isSelected = selectedIdx === idx;

              let cardClasses =
                'bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-slate-900';
              if (isEliminated) {
                cardClasses =
                  'bg-slate-100 border-slate-200 text-slate-400 opacity-45 cursor-not-allowed';
              } else if (isAnswered) {
                if (isThisCorrect) {
                  cardClasses =
                    'bg-emerald-50 border-emerald-600 text-emerald-950 ring-2 ring-emerald-500/30';
                } else if (isSelected) {
                  cardClasses =
                    'bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/20';
                } else {
                  cardClasses = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered || isEliminated}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[68px] w-full text-left rounded-xl border-2 p-4 transition-all duration-150 flex items-center gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600 ${cardClasses}`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
                      isAnswered && isThisCorrect
                        ? 'bg-emerald-600 text-white'
                        : isAnswered && isSelected && !isThisCorrect
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <OptionIcon icon={option.icon} className="w-5 h-5" />
                  </span>

                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-mono text-slate-500 block">
                      Option {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-semibold leading-snug block">
                      {option.label}
                    </span>
                  </div>

                  {isAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-label="Correct" />
                  )}
                  {isAnswered && isSelected && !isThisCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-label="Incorrect" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Educational Micro-Card ("Did You Know?" / "Real-World Impact") */}
          {isAnswered && (
            <div
              className={`mt-6 rounded-xl p-4 sm:p-5 border animate-pop-in ${
                isCorrectSelection
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-sky-50 border-sky-300 text-slate-900'
              }`}
              role="status"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono font-bold text-emerald-800">
                    {isCorrectSelection
                      ? 'Did You Know? · Biome Healing +1'
                      : shieldSavedMessage
                      ? 'Streak Shield Protected Your Streak · Real-World Impact'
                      : 'Real-World Impact · Science Note'}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNextPuzzle}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-600 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>
                    {qIndex + 1 >= questions.length ? 'Finish Level' : 'Next Puzzle'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {paused && !summary && (
        <PauseModal
          levelTitle={level.title}
          questionNumber={qIndex + 1}
          totalQuestions={questions.length}
          score={score}
          onResume={() => setPaused(false)}
          onRestart={resetRunState}
          onExitToMap={onExitToMap}
        />
      )}

      {summary && (
        <LevelSummaryModal
          level={level}
          summary={summary}
          onReplay={resetRunState}
          onNextLevel={() => onAdvanceNextLevel(levelId + 1)}
          onWorldMap={onExitToMap}
        />
      )}
    </div>
  );
};
