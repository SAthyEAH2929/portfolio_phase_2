/**
 * Web Audio API Sound Engine
 * Generates soothing ambient lo-fi music, gentle breeze, and interactive sound effects
 * 100% self-contained with zero external asset dependencies.
 */

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.isMuted = true; // start muted, prompt or unmute on first toggle
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.breezeNode = null;
    this.musicInterval = null;
    this.initialized = false;

    // Lo-fi chord progression frequencies (warm minor 7th / maj7 jazz chords in C/F/Am/G)
    this.chordProgressions = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
      [220.00, 261.63, 329.63, 392.00], // Am7   (A3, C4, E4, G4)
      [174.61, 220.00, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
      [196.00, 246.94, 293.66, 349.23], // G7    (G3, B3, D4, F4)
      [293.66, 349.23, 440.00, 523.25], // Dm7   (D4, F4, A4, C5)
      [164.81, 196.00, 246.94, 293.66]  // Em7   (E3, G3, B3, D4)
    ];
    this.currentChordIndex = 0;
  }

  init() {
    if (this.initialized) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.6, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Music Gain & Filter
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.28, this.ctx.currentTime);

      this.lofiFilter = this.ctx.createBiquadFilter();
      this.lofiFilter.type = 'lowpass';
      this.lofiFilter.frequency.setValueAtTime(650, this.ctx.currentTime);
      this.lofiFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

      this.musicGain.connect(this.lofiFilter);
      this.lofiFilter.connect(this.masterGain);

      // SFX Gain
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.startAmbientBreeze();
      this.startLofiMusic();
      this.initialized = true;
    } catch (e) {
      console.warn("Web Audio not allowed yet or not supported", e);
    }
  }

  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    if (!this.initialized) {
      this.init();
      this.isMuted = false;
      if (this.ctx && this.masterGain) {
        this.ctx.resume();
        this.masterGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
      }
      return !this.isMuted;
    }

    this.resumeContext();
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const targetGain = this.isMuted ? 0 : 0.6;
      this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
    }
    return !this.isMuted;
  }

  startAmbientBreeze() {
    if (!this.ctx) return;
    try {
      // Pink/Brown noise buffer for gentle planetary wind
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        output[i] = (b0 + b1 + b2 + b3) * 0.05;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const breezeFilter = this.ctx.createBiquadFilter();
      breezeFilter.type = 'bandpass';
      breezeFilter.frequency.setValueAtTime(320, this.ctx.currentTime);
      breezeFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

      // Gentle LFO to sway wind frequency
      const lfo = this.ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // slow wave
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(120, this.ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(breezeFilter.frequency);

      const breezeGain = this.ctx.createGain();
      breezeGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

      whiteNoise.connect(breezeFilter);
      breezeFilter.connect(breezeGain);
      breezeGain.connect(this.masterGain);

      whiteNoise.start(0);
      lfo.start(0);
    } catch (e) {
      console.warn("Breeze sound generation error", e);
    }
  }

  startLofiMusic() {
    if (!this.ctx) return;
    const playChordStep = () => {
      if (this.isMuted) {
        this.musicInterval = setTimeout(playChordStep, 4200);
        return;
      }

      const chord = this.chordProgressions[this.currentChordIndex];
      this.currentChordIndex = (this.currentChordIndex + 1) % this.chordProgressions.length;
      const now = this.ctx.currentTime;

      // Play soft electric piano/synth chime for each note in chord
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Warm blend of sine and triangle
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        // Add subtle detune for vintage analog warmth
        const detune = (Math.random() - 0.5) * 12;
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        osc.detune.setValueAtTime(detune, now);

        const noteGain = 0.07 / (idx + 1);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(noteGain, now + idx * 0.08 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 3.8);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 4.0);
      });

      // Schedule next chord
      this.musicInterval = setTimeout(playChordStep, 4500);
    };

    playChordStep();
  }

  playFootstep() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = 90 + Math.random() * 40;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {}
  }

  playJump() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.15);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {}
  }

  playInteract() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880]; // A major arpeggio
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.05);

        gain.gain.setValueAtTime(0.001, now + i * 0.05);
        gain.gain.linearRampToValueAtTime(0.1, now + i * 0.05 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.4);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.45);
      });
    } catch (e) {}
  }

  playWarp() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const freqs = [329.63, 392.00, 493.88, 587.33, 659.25, 783.99];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.6);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.65);
      });
    } catch (e) {}
  }

  playClick() {
    if (!this.initialized || this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }
}

export const soundManager = new SoundManager();
