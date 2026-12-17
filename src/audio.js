// Procedural Web Audio API synthesizer for SkyCap Odyssey v0.2

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.noteIndex = 0;
    this.melody = [
      523.25, 659.25, 783.99, 659.25,
      880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      1046.5, 880.0, 783.99, 659.25
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startMusic() {
    if (this.muted || this.musicTimer) return;
    this.init();
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.playTone(freq, 0.24, 'triangle', 0.04);
      if (this.noteIndex % 2 === 0) {
        this.playTone(freq * 0.25, 0.3, 'sine', 0.035);
      }
      this.noteIndex++;
    }, 260);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playJump() {
    this.init();
    this.playTone(320, 0.18, 'sine', 0.15, 640);
  }

  playCapBounce() {
    this.init();
    this.playTone(440, 0.16, 'triangle', 0.18, 920);
    this.playTone(660, 0.14, 'sine', 0.12, 1180, 0.05);
  }

  playCapThrow() {
    this.init();
    this.playTone(580, 0.14, 'triangle', 0.13, 300);
    this.playTone(720, 0.1, 'sine', 0.08, 480, 0.03);
  }

  playCoin() {
    this.init();
    this.playTone(987.77, 0.08, 'sine', 0.14);
    this.playTone(1318.51, 0.18, 'sine', 0.14, null, 0.07);
  }

  playSpring() {
    this.init();
    this.playTone(240, 0.26, 'sine', 0.18, 880);
  }

  playBonk() {
    this.init();
    this.playTone(300, 0.12, 'triangle', 0.16, 140);
    this.playTone(480, 0.12, 'sine', 0.1, 680, 0.04);
  }

  playSwitch() {
    this.init();
    this.playTone(620, 0.1, 'square', 0.08, 930);
    this.playTone(930, 0.14, 'triangle', 0.12, 1240, 0.08);
  }

  playCapture() {
    this.init();
    this.playTone(380, 0.12, 'sine', 0.14, 760);
    this.playTone(760, 0.18, 'triangle', 0.14, 1140, 0.07);
  }

  playBossHit() {
    this.init();
    this.playTone(180, 0.22, 'sawtooth', 0.12, 90);
    this.playTone(520, 0.16, 'triangle', 0.14, 880, 0.05);
  }

  playCheckpoint() {
    this.init();
    this.playTone(523.25, 0.12, 'triangle', 0.14);
    this.playTone(659.25, 0.12, 'triangle', 0.14, null, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.15, null, 0.18);
  }

  playMoon() {
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.16, null, i * 0.08);
    });
  }

  playHurt() {
    this.init();
    this.playTone(260, 0.24, 'sawtooth', 0.08, 120);
  }

  playGameOver() {
    this.init();
    [392, 349.23, 311.13, 261.63].forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.12, null, i * 0.12);
    });
  }

  playWin() {
    this.init();
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    fanfare.forEach((n, i) => {
      this.playTone(n, i === fanfare.length - 1 ? 0.5 : 0.16, 'triangle', 0.17, null, i * 0.1);
    });
  }
}

export const sound = new SoundEngine();
