import { useCallback, useEffect, useState } from 'react';
import { PuzzleStage } from './components/PuzzleStage';
import { SplashScreen } from './components/SplashScreen';
import { WorldMapHub } from './components/WorldMapHub';
import {
  applyLevelCompletion,
  createInitialProgress,
  loadProgressFromStorage,
  saveProgressToStorage,
} from './game/rules';
import { LevelRunSummary, PlayerProgress, ScreenMode } from './types/game';
import { soundEngine } from './utils/sound';

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgressFromStorage());
  const [screen, setScreen] = useState<ScreenMode>(() =>
    hasAutostartParam() ? 'hub' : 'splash'
  );
  const [activeLevelId, setActiveLevelId] = useState<number>(1);

  // Sync mute state to soundEngine
  useEffect(() => {
    soundEngine.setMuted(progress.muted);
  }, [progress.muted]);

  // Persist progress on every update
  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  // Sync body state attribute for splash & hub (PuzzleStage manages playing/paused/gameover)
  useEffect(() => {
    if (screen === 'splash') {
      document.body.dataset.state = 'title';
    } else if (screen === 'hub') {
      document.body.dataset.state = 'playing';
    }
  }, [screen]);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) soundEngine.playClick();
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleEnterHub = useCallback(() => {
    soundEngine.playStart();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setScreen('hub');
  }, []);

  const handleSelectLevel = useCallback((levelId: number) => {
    soundEngine.playStart();
    setActiveLevelId(levelId);
    setScreen('puzzle');
  }, []);

  const handleSpendGems = useCallback((amount: number) => {
    setProgress((prev) => ({
      ...prev,
      gems: Math.max(0, prev.gems - amount),
    }));
  }, []);

  const handlePlaySound = useCallback(
    (
      kind: 'click' | 'correct' | 'wrong' | 'powerup' | 'complete',
      streak?: number
    ) => {
      switch (kind) {
        case 'click':
          soundEngine.playClick();
          break;
        case 'correct':
          soundEngine.playCorrect(streak);
          break;
        case 'wrong':
          soundEngine.playWrong();
          break;
        case 'powerup':
          soundEngine.playPowerUp();
          break;
        case 'complete':
          soundEngine.playLevelComplete();
          break;
      }
    },
    []
  );

  const handleCompleteLevel = useCallback(
    (result: {
      levelId: number;
      correctCount: number;
      totalQuestions: number;
      score: number;
      maxStreak: number;
    }): LevelRunSummary => {
      const { nextProgress, summary } = applyLevelCompletion(progress, result);
      setProgress(nextProgress);
      return summary;
    },
    [progress]
  );

  const handleResetProgress = useCallback(() => {
    soundEngine.playClick();
    setProgress((prev) => ({
      ...createInitialProgress(),
      muted: prev.muted,
    }));
  }, []);

  if (screen === 'splash') {
    return (
      <SplashScreen
        muted={progress.muted}
        onToggleMute={handleToggleMute}
        onPlay={handleEnterHub}
      />
    );
  }

  if (screen === 'hub') {
    return (
      <WorldMapHub
        progress={progress}
        onSelectLevel={handleSelectLevel}
        onToggleMute={handleToggleMute}
        onResetProgress={handleResetProgress}
        onReturnSplash={() => {
          soundEngine.playClick();
          setScreen('splash');
        }}
      />
    );
  }

  return (
    <PuzzleStage
      levelId={activeLevelId}
      gems={progress.gems}
      muted={progress.muted}
      onSpendGems={handleSpendGems}
      onToggleMute={handleToggleMute}
      onPlaySound={handlePlaySound}
      onCompleteLevel={handleCompleteLevel}
      onExitToMap={() => {
        soundEngine.playClick();
        setScreen('hub');
      }}
      onAdvanceNextLevel={(nextId) => {
        soundEngine.playStart();
        setActiveLevelId(nextId);
      }}
    />
  );
}
