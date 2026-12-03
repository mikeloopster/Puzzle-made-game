class EcoSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.06, 'triangle', 0.07, 0, 620);
  }

  public playStart() {
    this.playTone(392, 0.14, 'sine', 0.1, 0);
    this.playTone(523.25, 0.16, 'sine', 0.11, 0.08);
    this.playTone(659.25, 0.24, 'triangle', 0.11, 0.16);
  }

  public playCorrect(streak = 1) {
    const pitchBoost = Math.min(streak - 1, 6) * 22;
    this.playTone(523.25 + pitchBoost, 0.14, 'sine', 0.12, 0);
    this.playTone(659.25 + pitchBoost, 0.16, 'sine', 0.12, 0.07);
    this.playTone(783.99 + pitchBoost, 0.26, 'triangle', 0.11, 0.14);
  }

  public playWrong() {
    this.playTone(210, 0.18, 'triangle', 0.12, 0, 145);
    this.playTone(165, 0.22, 'sine', 0.1, 0.09, 120);
  }

  public playPowerUp() {
    this.playTone(587.33, 0.1, 'sine', 0.09, 0);
    this.playTone(880, 0.18, 'triangle', 0.1, 0.06);
  }

  public playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, idx === 3 ? 'triangle' : 'sine', 0.12, idx * 0.1);
    });
  }
}

export const soundEngine = new EcoSoundEngine();
