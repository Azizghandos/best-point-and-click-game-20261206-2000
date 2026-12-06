// All sound in Emberlight is generated with WebAudio — no audio files.
// Soft chimes for picking things up, a low thunk for doors, a warm hum while
// the lamp burns, and a slow wave wash outside. Nothing plays until the
// player first interacts, so browsers' autoplay rules are respected.

export function createAudio() {
  const api = {
    ctx: null,
    muted: false,
    humNodes: null,
    waveNodes: null,

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    },

    // One short sine blip, the game's "you clicked something" voice.
    blip(freq = 660, dur = 0.09, vol = 0.12) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },

    // Two-note chime when Mara picks something up.
    chime() {
      this.blip(523.25, 0.14, 0.14);
      setTimeout(() => this.blip(783.99, 0.2, 0.12), 90);
    },

    // Low wooden thunk for doors and drawers.
    thunk() {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    },

    // Footstep tick while Mara walks.
    step() {
      this.blip(190 + Math.random() * 40, 0.05, 0.05);
    },

    // Warm lamp hum: a low oscillator pair that starts when the lamp lights.
    startLampHum() {
      if (!this.ctx || this.muted || this.humNodes) return;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 98;
      osc2.type = 'sine';
      osc2.frequency.value = 147;
      gain.gain.value = 0.0;
      gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 2);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc2.start();
      this.humNodes = { osc, osc2, gain };
    },

    stopLampHum() {
      if (!this.humNodes) return;
      try {
        this.humNodes.gain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.5);
        this.humNodes.osc.stop(this.ctx.currentTime + 0.6);
        this.humNodes.osc2.stop(this.ctx.currentTime + 0.6);
      } catch (e) { /* already stopped */ }
      this.humNodes = null;
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) this.stopLampHum();
      return this.muted;
    },
  };
  return api;
}
