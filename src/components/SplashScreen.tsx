import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { EcoLogo } from './EcoLogo';

interface SplashScreenProps {
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  muted,
  onToggleMute,
  onPlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadPct, setLoadPct] = useState(15);

  // Smooth animated loading bar on startup
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round(15 + (elapsed / 950) * 85));
      setLoadPct(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Enter / Space start handshake
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onPlay]);

  // Ambient live eco-particles background on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.5 + (i % 4) * 1.1,
      vx: (Math.random() - 0.5) * 20,
      vy: -14 - Math.random() * 24,
      hue: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#34D399' : '#FDE68A',
      alpha: 0.25 + (i % 5) * 0.12,
    }));

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Soft botanical radial backdrop
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, '#0D4A3B');
      grad.addColorStop(0.55, '#072C23');
      grad.addColorStop(1, '#041914');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;

        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.hue;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden px-6 py-10">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Top-right Sound Toggle */}
      <div className="fixed top-5 right-5 z-20">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-950/90 border border-emerald-400/30 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-900/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-300 whitespace-nowrap shrink-0"
        >
          {muted ? <VolumeX className="w-5 h-5 text-amber-300" /> : <Volume2 className="w-5 h-5 text-emerald-300" />}
          <span className="text-sm font-medium">{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>

      {/* Centered Emblem & Title Lockup */}
      <section className="relative z-10 max-w-xl w-full flex flex-col items-center text-center">
        <div className="animate-float-slow mb-6">
          <EcoLogo size={136} glow />
        </div>

        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white text-balance leading-[1.06]">
          Climate Made Puzzle
        </h1>

        <p className="mt-3 text-base sm:text-lg font-medium text-emerald-200/90 tracking-wide">
          A Production of Evanson Marechu
        </p>

        <p className="mt-5 max-w-lg text-sm sm:text-base text-emerald-100/80 leading-relaxed text-balance">
          Heal warming skies, rescue oceans, restore rainforests, and build clean-energy cities across 75 interactive eco-puzzles.
        </p>

        {/* Animated Loading Bar */}
        <div className="mt-8 w-full max-w-xs" aria-label="Game initialization progress">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-200/80 mb-1.5 tabular-nums">
            <span>{loadPct < 100 ? 'Preparing Eco-Biomes' : 'World Ready'}</span>
            <span>{loadPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-emerald-950/90 border border-emerald-400/25 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-transform duration-150 origin-left"
              style={{ transform: `scaleX(${loadPct / 100})` }}
            />
          </div>
        </div>

        {/* Primary Play CTA */}
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onPlay}
            className="inline-flex items-center justify-center gap-3 min-h-[52px] px-10 py-3.5 rounded-2xl bg-emerald-400 text-emerald-950 font-display font-bold text-lg tracking-wide shadow-lg shadow-emerald-950/60 hover:bg-emerald-300 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200 whitespace-nowrap shrink-0"
          >
            <Play className="w-5 h-5 fill-emerald-950" aria-hidden="true" />
            <span>PLAY</span>
          </button>
        </div>

        <p className="mt-7 text-xs font-mono text-emerald-200/65 tracking-wide">
          Click PLAY or press Enter / Space · 5 Levels · 75 Puzzles
        </p>
      </section>
    </main>
  );
};
