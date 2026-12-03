import React from 'react';
import { Map, Play, RotateCcw } from 'lucide-react';

interface PauseModalProps {
  levelTitle: string;
  questionNumber: number;
  totalQuestions: number;
  score: number;
  onResume: () => void;
  onRestart: () => void;
  onExitToMap: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelTitle,
  questionNumber,
  totalQuestions,
  score,
  onResume,
  onRestart,
  onExitToMap,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border border-emerald-200 animate-pop-in">
        <p className="text-xs font-mono font-semibold text-emerald-700">
          Game Paused · {levelTitle}
        </p>
        <h2 id="pause-modal-title" className="font-display text-2xl font-bold mt-1 text-slate-900">
          Take a Breath
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5 border border-slate-200 font-mono tabular-nums">
          <div>
            <div className="text-xs text-slate-500 font-sans">Progress</div>
            <div className="text-lg font-bold text-slate-900">
              {questionNumber} / {totalQuestions}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-sans">Current Score</div>
            <div className="text-lg font-bold text-emerald-700">{score}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-600 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" aria-hidden="true" />
            <span>Resume Level</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 text-slate-800 font-medium hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restart Level</span>
          </button>

          <button
            type="button"
            onClick={onExitToMap}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Return to World Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};
