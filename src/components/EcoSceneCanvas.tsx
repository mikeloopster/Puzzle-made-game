import React, { useEffect, useRef } from 'react';
import { SceneVisualKey } from '../types/game';

interface EcoSceneCanvasProps {
  sceneKey: SceneVisualKey;
  planetHealth: number; // 10 to 100
  healPulseCount: number; // increments each time player answers right
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  kind: 'heal' | 'ambient' | 'smoke';
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

export const EcoSceneCanvas: React.FC<EcoSceneCanvasProps> = ({
  sceneKey,
  planetHealth,
  healPulseCount,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    sceneKey,
    targetHealth: planetHealth,
    displayHealth: planetHealth,
    paused,
    burstFrames: 0,
  });

  useEffect(() => {
    stateRef.current.sceneKey = sceneKey;
    stateRef.current.targetHealth = planetHealth;
    stateRef.current.paused = paused;
  }, [sceneKey, planetHealth, paused]);

  useEffect(() => {
    if (healPulseCount > 0) {
      stateRef.current.burstFrames = 36;
    }
  }, [healPulseCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = Array.from({ length: 28 }, (_, idx) => ({
      x: (idx * 37) % 360,
      y: (idx * 23) % 210,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.25 - Math.random() * 0.5,
      radius: 1.5 + Math.random() * 2.4,
      alpha: 0.4 + Math.random() * 0.5,
      kind: idx % 3 === 0 ? 'smoke' : 'ambient',
    }));

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const drawScene = (now: number) => {
      const rawDt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const s = stateRef.current;
      if (!s.paused) {
        time += rawDt;
        s.displayHealth += (s.targetHealth - s.displayHealth) * Math.min(1, rawDt * 4);
        if (s.burstFrames > 0) s.burstFrames--;
      }

      const w = canvas.width;
      const h = canvas.height;
      const healRatio = Math.max(0, Math.min(1, (s.displayHealth - 15) / 85));

      // Sky gradient morphs from hazy amber-smog to crisp azure-emerald
      const skyTop = lerpColor([71, 45, 38], [14, 116, 144], healRatio);
      const skyBot = lerpColor([124, 83, 62], [110, 231, 183], healRatio);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      skyGrad.addColorStop(0, skyTop);
      skyGrad.addColorStop(1, skyBot);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun / Halo
      const sunX = w * 0.78;
      const sunY = h * 0.23;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 54);
      sunGlow.addColorStop(0, healRatio > 0.5 ? '#FEF08A' : '#FCA5A5');
      sunGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = healRatio > 0.5 ? '#FEF9C3' : '#FDBA74';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills
      ctx.fillStyle = lerpColor([68, 64, 60], [6, 95, 70], healRatio);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      ctx.quadraticCurveTo(w * 0.25, h * 0.48, w * 0.52, h * 0.64);
      ctx.quadraticCurveTo(w * 0.78, h * 0.76, w, h * 0.56);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Scene-specific visual elements
      if (s.sceneKey === 'glacier') {
        // Ocean water
        ctx.fillStyle = lerpColor([30, 58, 72], [2, 132, 199], healRatio);
        ctx.fillRect(0, h * 0.68, w, h * 0.32);
        // Glacier peaks grow wider and brighter with healRatio
        const iceHeight = 42 + healRatio * 44;
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * 0.7);
        ctx.lineTo(w * 0.26, h * 0.7 - iceHeight);
        ctx.lineTo(w * 0.46, h * 0.7 - iceHeight * 0.55);
        ctx.lineTo(w * 0.62, h * 0.7 - iceHeight * 0.85);
        ctx.lineTo(w * 0.84, h * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.moveTo(w * 0.26, h * 0.7 - iceHeight);
        ctx.lineTo(w * 0.36, h * 0.7);
        ctx.lineTo(w * 0.46, h * 0.7 - iceHeight * 0.55);
        ctx.closePath();
        ctx.fill();
      } else if (s.sceneKey === 'coral_reef' || s.sceneKey === 'plastic_river' || s.sceneKey === 'watershed') {
        // River / Ocean foreground
        const waterColor = lerpColor([55, 65, 81], [6, 182, 212], healRatio);
        ctx.fillStyle = waterColor;
        ctx.fillRect(0, h * 0.58, w, h * 0.42);

        // Animated ripples
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.38)';
        ctx.lineWidth = 2;
        for (let row = 0; row < 3; row++) {
          ctx.beginPath();
          const ry = h * (0.68 + row * 0.1);
          for (let rx = 0; rx <= w; rx += 18) {
            const dy = Math.sin(rx * 0.04 + time * 2.2 + row) * 3;
            if (rx === 0) ctx.moveTo(rx, ry + dy);
            else ctx.lineTo(rx, ry + dy);
          }
          ctx.stroke();
        }

        if (s.sceneKey === 'coral_reef') {
          // Coral branches turn from bleached white to vibrant coral/teal
          const coralPositions = [0.22, 0.44, 0.68, 0.84];
          coralPositions.forEach((px, idx) => {
            const cx = w * px;
            const cy = h * 0.96;
            const color =
              idx % 2 === 0
                ? lerpColor([226, 232, 240], [244, 114, 182], healRatio)
                : lerpColor([203, 213, 225], [45, 212, 191], healRatio);
            ctx.strokeStyle = color;
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx, cy - 28);
            ctx.moveTo(cx, cy - 14);
            ctx.lineTo(cx - 12, cy - 28);
            ctx.moveTo(cx, cy - 18);
            ctx.lineTo(cx + 12, cy - 30);
            ctx.stroke();
          });
          // Swimming fish appear as water heals
          const fishCount = Math.floor(1 + healRatio * 4);
          for (let f = 0; f < fishCount; f++) {
            const fx = ((time * (28 + f * 7) + f * 85) % (w + 40)) - 20;
            const fy = h * (0.66 + (f % 3) * 0.08) + Math.sin(time * 3 + f) * 4;
            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.ellipse(fx, fy, 7, 3.8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(fx - 6, fy);
            ctx.lineTo(fx - 12, fy - 4);
            ctx.lineTo(fx - 12, fy + 4);
            ctx.closePath();
            ctx.fill();
          }
        } else {
          // Floating plastic debris disappears as healRatio increases
          const debrisCount = Math.round((1 - healRatio) * 7);
          ctx.fillStyle = '#CBD5E1';
          for (let d = 0; d < debrisCount; d++) {
            const dx = (w * (0.14 + d * 0.12) + Math.sin(time + d) * 6) % w;
            const dy = h * (0.72 + (d % 2) * 0.12);
            ctx.fillRect(dx, dy, 10, 5);
          }
        }
      } else if (s.sceneKey === 'solar_wind' || s.sceneKey === 'circular_city' || s.sceneKey === 'smog_city') {
        // Ground
        ctx.fillStyle = lerpColor([51, 65, 85], [16, 185, 129], healRatio * 0.85);
        ctx.fillRect(0, h * 0.72, w, h * 0.28);

        // City silhouette buildings
        const bWidths = [28, 34, 24, 38, 28];
        const bHeights = [46, 68, 38, 56, 44];
        let bx = 24;
        bWidths.forEach((bw, idx) => {
          const bh = bHeights[idx];
          ctx.fillStyle = lerpColor([51, 65, 85], [15, 118, 110], healRatio);
          ctx.fillRect(bx, h * 0.72 - bh, bw, bh);
          // Roof greenery when healed
          if (healRatio > 0.45) {
            ctx.fillStyle = '#34D399';
            ctx.fillRect(bx, h * 0.72 - bh - 4, bw, 4);
          }
          bx += bw + 12;
        });

        // Spinning Wind Turbines on right side
        [0.72, 0.86].forEach((txRatio, idx) => {
          const tx = w * txRatio;
          const ty = h * 0.72;
          const mastH = idx === 0 ? 64 : 52;
          ctx.strokeStyle = '#F8FAFC';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx, ty - mastH);
          ctx.stroke();

          const hubY = ty - mastH;
          const spinSpeed = 1.4 + healRatio * 2.4;
          for (let blade = 0; blade < 3; blade++) {
            const ang = time * spinSpeed + blade * ((Math.PI * 2) / 3) + idx;
            ctx.beginPath();
            ctx.moveTo(tx, hubY);
            ctx.lineTo(tx + Math.cos(ang) * 22, hubY + Math.sin(ang) * 22);
            ctx.stroke();
          }
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(tx, hubY, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Rainforest / Soil / Greenhouse / E-waste ground & lush trees
        ctx.fillStyle = lerpColor([92, 68, 52], [16, 185, 129], healRatio);
        ctx.fillRect(0, h * 0.72, w, h * 0.28);

        const treeSpots = [0.15, 0.3, 0.48, 0.66, 0.83];
        treeSpots.forEach((tp, idx) => {
          const tx = w * tp;
          const ty = h * 0.74;
          const active = healRatio > idx * 0.14;
          // Trunk
          ctx.fillStyle = '#78350F';
          ctx.fillRect(tx - 4, ty - 26, 8, 28);
          if (active) {
            const canopyRadius = 17 + healRatio * 8;
            ctx.fillStyle = idx % 2 === 0 ? '#10B981' : '#22C55E';
            ctx.beginPath();
            ctx.arc(tx, ty - 34, canopyRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#6EE7B7';
            ctx.beginPath();
            ctx.arc(tx - 5, ty - 39, canopyRadius * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      // Particles (smoke when low health, sparkling emerald/cyan motes when healing)
      for (const p of particles) {
        if (!s.paused) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = h * 0.75;
            p.x = Math.random() * w;
          }
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
        }
        if (p.kind === 'smoke' && healRatio < 0.65) {
          ctx.fillStyle = `rgba(100, 116, 139, ${(1 - healRatio) * 0.42})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const boost = s.burstFrames > 0 ? 1.5 : 1;
          ctx.fillStyle =
            s.burstFrames > 0
              ? `rgba(167, 243, 208, ${Math.min(1, p.alpha * 1.4)})`
              : `rgba(224, 242, 254, ${p.alpha * (0.3 + healRatio * 0.6)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * boost, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(drawScene);
    };

    rafId = requestAnimationFrame(drawScene);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={200}
      data-testid="eco-scene-canvas"
      className="w-full h-32 sm:h-44 lg:h-48 rounded-xl border border-emerald-400/20 block"
      aria-label="Live animated climate biome responding to your puzzle answers"
    />
  );
};
