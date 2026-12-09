import { KATTAIS, RAGAS, SEMITONE_RATIOS_JI, SWARASTHANA_SEMITONES, TALAS } from './carnatic-data.js';

export class CarnaticAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.tanpuraGain = null;
    this.tanpuraNodes = [];
    this.tanpuraRunning = false;
    this.tanpuraTimer = null;

    this.isPlaying = false;
    this.isPaused = false;
    this.schedulerTimer = null;
    this.uiTimers = [];

    // Musical settings
    this.kattai = 'C#';
    this.ragaId = 'mohanam';
    this.customSwarasthana = {}; // e.g. { R: 'R2' }
    this.talaId = 'adi';
    this.tempo = 84; // BPM (1 beat = 1 akshara)
    this.playKaala = 1; // 0.5 (Vilamba), 1 (Prathama), 2 (Dvitiya), 3 (Tisra), 4 (Chaturtha)
    this.instrument = 'veena';
    this.metronomeEnabled = true;
    this.melodyEnabled = true;
    this.melodyVolume = 0.75;
    this.tanpuraVolume = 0.32;
    this.metronomeVolume = 0.45;
    this.tanpuraStringMode = 'pa'; // 'pa' | 'ma' | 'ni'

    // Playback queue state
    this.plan = [];
    this.flatQueue = []; // { step, event, startBeat, durBeats }
    this.nextIndex = 0;
    this.nextNoteTime = 0;
    this.nextBeatTime = 0;
    this.currentBeat = 0;
    this.totalBeats = 0;

    // Callbacks
    this.onEvent = null;
    this.onBeat = null;
    this.onStepChange = null;
    this.onComplete = null;
    this.onStateChange = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.tanpuraGain = this.ctx.createGain();
      this.tanpuraGain.gain.value = this.tanpuraVolume;
      this.tanpuraGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  getBaseHz() {
    const found = KATTAIS.find((k) => k.id === this.kattai) || KATTAIS[1];
    // Carnatic middle Sa centered comfortably around octave 3-4 (x2 from lower C3=130.8 -> 261.6Hz)
    return found.hz * 2;
  }

  resolveSwaraHz(swaraEvent) {
    if (!swaraEvent || swaraEvent.type !== 'swara') return null;
    const raga = RAGAS[this.ragaId] || RAGAS.mohanam;
    const swarasthana =
      swaraEvent.swarasthana ||
      this.customSwarasthana[swaraEvent.base] ||
      raga.map[swaraEvent.base] ||
      'S';

    const semitones = SWARASTHANA_SEMITONES[swarasthana] ?? 0;
    const ratio = SEMITONE_RATIOS_JI[semitones] ?? Math.pow(2, semitones / 12);
    const octaveFactor = Math.pow(2, swaraEvent.octave || 0);
    return this.getBaseHz() * ratio * octaveFactor;
  }

  // ========================
  // TANPURA SHRUTI DRONE
  // ========================
  startTanpura() {
    this.ensureContext();
    if (this.tanpuraRunning) return;
    this.tanpuraRunning = true;

    let pluckStep = 0;
    const pluckCycle = () => {
      if (!this.tanpuraRunning) return;
      const base = this.getBaseHz();
      let fourthFifthRatio = 3 / 4; // Lower Pa (3/2 * 0.5)
      if (this.tanpuraStringMode === 'ma') fourthFifthRatio = 2 / 3; // Lower Ma1 (4/3 * 0.5)
      if (this.tanpuraStringMode === 'ni') fourthFifthRatio = 15 / 16; // Lower Ni3

      const freqs = [
        base * fourthFifthRatio, // String 1: Pa / Ma / Ni (lower)
        base,                    // String 2: Sa (middle)
        base,                    // String 3: Sa (middle)
        base * 0.5,              // String 4: Sa (lower mandra)
      ];
      const f = freqs[pluckStep % 4];
      this.triggerTanpuraString(f, this.ctx.currentTime + 0.02);
      pluckStep++;
    };

    pluckCycle();
    this.tanpuraTimer = setInterval(pluckCycle, 950);
  }

  stopTanpura() {
    this.tanpuraRunning = false;
    if (this.tanpuraTimer) {
      clearInterval(this.tanpuraTimer);
      this.tanpuraTimer = null;
    }
  }

  toggleTanpura() {
    if (this.tanpuraRunning) this.stopTanpura();
    else this.startTanpura();
    return this.tanpuraRunning;
  }

  setTanpuraVolume(vol) {
    this.tanpuraVolume = vol;
    if (this.tanpuraGain && this.ctx) {
      this.tanpuraGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
    }
  }

  triggerTanpuraString(freq, time) {
    if (!this.ctx || !this.tanpuraGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    // Jawari buzz-like formant sweep
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5.2, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.8, time + 2.8);
    filter.Q.value = 2.2;

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.22, time + 0.08);
    env.gain.exponentialRampToValueAtTime(0.001, time + 3.4);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(this.tanpuraGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 3.5);
    osc2.stop(time + 3.5);
  }

  /**
   * Apply Carnatic gamaka pitch articulation ('kampita' | 'jaru_up' | 'jaru_down' | 'nokku')
   * to an oscillator and return any extra LFO oscillator to stop at release.
   */
  applyGamakaModulation(osc, baseFreq, time, durationSec, gamaka, freqScale = 1) {
    const targetHz = baseFreq * freqScale;
    if (!gamaka) {
      osc.frequency.setValueAtTime(targetHz, time);
      return null;
    }

    if (gamaka === 'jaru_up') {
      const startHz = Math.max(40, targetHz * 0.89);
      const glideEnd = time + Math.max(0.03, Math.min(0.18, durationSec * 0.45));
      osc.frequency.setValueAtTime(startHz, time);
      osc.frequency.exponentialRampToValueAtTime(targetHz, glideEnd);
      return null;
    }

    if (gamaka === 'jaru_down') {
      const startHz = targetHz * 1.12;
      const glideEnd = time + Math.max(0.03, Math.min(0.18, durationSec * 0.45));
      osc.frequency.setValueAtTime(startHz, time);
      osc.frequency.exponentialRampToValueAtTime(targetHz, glideEnd);
      return null;
    }

    if (gamaka === 'nokku') {
      const graceHz = targetHz * 1.15;
      const graceEnd = time + Math.max(0.02, Math.min(0.055, durationSec * 0.24));
      osc.frequency.setValueAtTime(graceHz, time);
      osc.frequency.setValueAtTime(targetHz, graceEnd);
      return null;
    }

    if (gamaka === 'kampita') {
      osc.frequency.setValueAtTime(targetHz, time);
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vib.frequency.value = durationSec < 0.25 ? 7.5 : 5.6;
      vibGain.gain.setValueAtTime(targetHz * 0.036, time);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      vib.start(time);
      vib.stop(time + durationSec + 0.1);
      return vib;
    }

    osc.frequency.setValueAtTime(targetHz, time);
    return null;
  }

  // ========================
  // SWARA MELODY SYNTHESIS
  // ========================
  triggerSwara(freq, time, durationSec, event = null) {
    if (!this.melodyEnabled || !this.ctx || !freq) return;
    const gamaka = event?.gamaka || null;

    const gain = this.ctx.createGain();
    const vol = this.melodyVolume * 0.45;
    gain.connect(this.masterGain);

    if (this.instrument === 'veena') {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'triangle';
      this.applyGamakaModulation(osc1, freq, time, durationSec, gamaka, 1);
      osc2.type = 'sawtooth';
      this.applyGamakaModulation(osc2, freq, time, durationSec, gamaka, 2);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.22;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4800, freq * 6), time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.4), time + Math.min(0.6, durationSec));

      const attackEnd = time + Math.min(0.015, durationSec * 0.25);
      const settleEnd = time + Math.min(0.28, durationSec * 0.55);
      const releaseStart = time + Math.max(Math.min(0.3, durationSec * 0.6), durationSec - 0.035);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol, attackEnd);
      gain.gain.linearRampToValueAtTime(vol * 0.65, settleEnd);
      gain.gain.linearRampToValueAtTime(vol * 0.5, releaseStart);
      gain.gain.exponentialRampToValueAtTime(0.001, time + durationSec + 0.05);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durationSec + 0.1);
      osc2.stop(time + durationSec + 0.1);
    } else if (this.instrument === 'flute') {
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      osc.type = 'sine';
      this.applyGamakaModulation(osc, freq, time, durationSec, gamaka, 1);

      lfo.frequency.value = 5.2;
      lfoGain.gain.value = gamaka === 'kampita' ? freq * 0.004 : freq * 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol * 0.9, time + 0.05);
      gain.gain.setValueAtTime(vol * 0.85, time + Math.max(0.06, durationSec - 0.04));
      gain.gain.exponentialRampToValueAtTime(0.001, time + durationSec + 0.04);

      osc.connect(gain);
      osc.start(time);
      lfo.start(time);
      osc.stop(time + durationSec + 0.06);
      lfo.stop(time + durationSec + 0.06);
    } else if (this.instrument === 'violin') {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      osc.type = 'sawtooth';
      this.applyGamakaModulation(osc, freq, time, durationSec, gamaka, 1);

      lfo.frequency.value = 5.5;
      lfoGain.gain.value = gamaka === 'kampita' ? freq * 0.004 : freq * 0.01;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3600, freq * 4.5), time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol * 0.72, time + 0.06);
      gain.gain.setValueAtTime(vol * 0.68, time + Math.max(0.07, durationSec - 0.03));
      gain.gain.exponentialRampToValueAtTime(0.001, time + durationSec + 0.05);

      osc.connect(filter);
      filter.connect(gain);
      osc.start(time);
      lfo.start(time);
      osc.stop(time + durationSec + 0.06);
      lfo.stop(time + durationSec + 0.06);
    } else {
      // Harmonium / Reed
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      this.applyGamakaModulation(osc1, freq, time, durationSec, gamaka, 1);
      osc2.type = 'square';
      this.applyGamakaModulation(osc2, freq, time, durationSec, gamaka, 1.002);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.18;

      filter.type = 'lowpass';
      filter.frequency.value = 2200;

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vol * 0.6, time + 0.02);
      gain.gain.setValueAtTime(vol * 0.55, time + Math.max(0.03, durationSec - 0.02));
      gain.gain.exponentialRampToValueAtTime(0.001, time + durationSec + 0.03);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durationSec + 0.05);
      osc2.stop(time + durationSec + 0.05);
    }
  }

  // Single-bow legato phrase for Violin across multiple notes under a continued Sahitya syllable
  triggerViolinBowPhrase(points, time, durationSec) {
    if (!this.melodyEnabled || !this.ctx || !points?.length) return;
    const gain = this.ctx.createGain();
    const vol = this.melodyVolume * 0.45;
    gain.connect(this.masterGain);

    const firstHz = points[0].hz;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(firstHz, time);

    lfo.frequency.value = 5.5;
    lfoGain.gain.setValueAtTime(firstHz * 0.01, time);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    for (let i = 1; i < points.length; i++) {
      const pt = points[i];
      if (!pt.hz) continue;
      osc.frequency.setTargetAtTime(pt.hz, time + pt.offsetSec, 0.022);
      lfoGain.gain.setValueAtTime(pt.hz * 0.01, time + pt.offsetSec);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3600, firstHz * 4.5), time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol * 0.72, time + 0.055);
    gain.gain.setValueAtTime(vol * 0.68, time + Math.max(0.065, durationSec - 0.03));
    gain.gain.exponentialRampToValueAtTime(0.001, time + durationSec + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    osc.start(time);
    lfo.start(time);
    osc.stop(time + durationSec + 0.06);
    lfo.stop(time + durationSec + 0.06);
  }

  // ========================
  // TALA METRONOME
  // ========================
  triggerBeatClick(beatIndex, time) {
    if (!this.metronomeEnabled || !this.ctx) return;
    const tala = TALAS[this.talaId] || TALAS.adi;
    const b = beatIndex % tala.beats;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    let clickFreq = 620;
    let peak = this.metronomeVolume * 0.22;
    if (b === 0) {
      // Samam!
      clickFreq = 1040;
      peak = this.metronomeVolume * 0.5;
    } else if (tala.accentBeats.includes(b)) {
      clickFreq = 860;
      peak = this.metronomeVolume * 0.36;
    } else if (tala.waveBeats.includes(b)) {
      clickFreq = 500;
      peak = this.metronomeVolume * 0.25;
    }

    osc.type = 'sine';
    osc.frequency.setValueAtTime(clickFreq, time);
    osc.frequency.exponentialRampToValueAtTime(clickFreq * 0.5, time + 0.04);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  // ========================
  // PERFORMANCE PLAYBACK
  // ========================
  loadPlan(plan) {
    this.stop();
    this.plan = plan || [];
    this.flatQueue = [];
    let beatCursor = 0;
    for (const step of this.plan) {
      for (const ev of step.events) {
        this.flatQueue.push({
          step,
          event: ev,
          startBeat: beatCursor,
          durBeats: ev.beatDuration,
          sustainTotalBeats: ev.beatDuration,
        });
        beatCursor += ev.beatDuration;
      }
    }

    // Merge consecutive sustain beats (',' and ';') into each swara's sounding duration
    for (let i = 0; i < this.flatQueue.length; i++) {
      const curr = this.flatQueue[i];
      if (curr.event.type !== 'swara') continue;
      let total = curr.durBeats;
      let k = i + 1;
      while (
        k < this.flatQueue.length &&
        this.flatQueue[k].step.stepIndex === curr.step.stepIndex &&
        this.flatQueue[k].event.type === 'sustain'
      ) {
        total += this.flatQueue[k].durBeats;
        k++;
      }
      curr.sustainTotalBeats = total;
      curr.bowTotalBeats = total;
      curr.bowPhraseNotes = [];
      curr.inParentBow = false;
    }

    // Group consecutive swaras into single-bow legato phrases when Sahitya continues (',' or '.' or '-')
    for (let i = 0; i < this.flatQueue.length; i++) {
      const curr = this.flatQueue[i];
      if (curr.event.type !== 'swara' || curr.inParentBow) continue;

      const phraseNotes = [];
      let endBeat = curr.startBeat + curr.sustainTotalBeats;
      let k = i + 1;
      while (k < this.flatQueue.length && this.flatQueue[k].step.stepIndex === curr.step.stepIndex) {
        const nextItem = this.flatQueue[k];
        if (nextItem.event.type === 'sustain') {
          k++;
          continue;
        }
        if (nextItem.event.type === 'swara' && nextItem.event.continued) {
          nextItem.inParentBow = true;
          phraseNotes.push({
            event: nextItem.event,
            beatOffset: nextItem.startBeat - curr.startBeat,
          });
          endBeat = nextItem.startBeat + nextItem.sustainTotalBeats;
          k++;
          continue;
        }
        break;
      }

      if (phraseNotes.length > 0) {
        curr.bowPhraseNotes = phraseNotes;
        curr.bowTotalBeats = endBeat - curr.startBeat;
      }
    }

    this.totalBeats = beatCursor;
  }

  play(startStepIndex = 0) {
    this.ensureContext();
    if (!this.flatQueue.length) return;

    if (this.isPaused && startStepIndex === 0) {
      this.isPaused = false;
      this.isPlaying = true;
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this.nextBeatTime = this.ctx.currentTime + 0.08;
      this.startScheduler();
      this.onStateChange?.({ isPlaying: true, isPaused: false });
      return;
    }

    this.clearTimers();
    this.isPlaying = true;
    this.isPaused = false;

    if (startStepIndex > 0) {
      const idx = this.flatQueue.findIndex((item) => item.step.stepIndex >= startStepIndex);
      this.nextIndex = idx >= 0 ? idx : 0;
    } else {
      this.nextIndex = 0;
    }

    this.currentBeat = 0;
    const now = this.ctx.currentTime + 0.08;
    this.nextNoteTime = now;
    this.nextBeatTime = now;
    this.lastAnnouncedStep = -1;

    this.startScheduler();
    this.onStateChange?.({ isPlaying: true, isPaused: false });
  }

  pause() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.isPaused = true;
    this.clearTimers();
    this.onStateChange?.({ isPlaying: false, isPaused: true });
  }

  stop() {
    this.isPlaying = false;
    this.isPaused = false;
    this.nextIndex = 0;
    this.currentBeat = 0;
    this.lastAnnouncedStep = -1;
    this.clearTimers();
    this.onStateChange?.({ isPlaying: false, isPaused: false });
  }

  clearTimers() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    for (const t of this.uiTimers) clearTimeout(t);
    this.uiTimers = [];
  }

  startScheduler() {
    const lookaheadMs = 35;
    const scheduleAheadSec = 0.16;

    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      const secPerBeat = 60 / Math.max(30, Math.min(240, this.tempo));
      const kaalaMult = Math.max(0.25, Number(this.playKaala) || 1);
      const noteSecPerBeat = secPerBeat / kaalaMult;
      const now = this.ctx.currentTime;

      // Schedule Tala metronome beats (Tala beat stays anchored to BPM while Kaala scales swara velocity)
      while (this.nextBeatTime < now + scheduleAheadSec && this.nextIndex < this.flatQueue.length) {
        const beatIdx = this.currentBeat;
        const t = this.nextBeatTime;
        this.triggerBeatClick(beatIdx, t);

        const delayMs = Math.max(0, (t - now) * 1000);
        const timer = setTimeout(() => {
          if (this.isPlaying) {
            this.onBeat?.({ beatIndex: beatIdx, tala: TALAS[this.talaId] || TALAS.adi });
          }
        }, delayMs);
        this.uiTimers.push(timer);

        this.nextBeatTime += secPerBeat;
        this.currentBeat++;
      }

      // Schedule Swara notes
      while (this.nextIndex < this.flatQueue.length && this.nextNoteTime < now + scheduleAheadSec) {
        const item = this.flatQueue[this.nextIndex];
        const durSec = item.durBeats * noteSecPerBeat;
        const t = this.nextNoteTime;

        if (item.event.type === 'swara') {
          const hz = this.resolveSwaraHz(item.event);
          if (hz) {
            if (this.instrument === 'violin' && item.inParentBow) {
              // Already sounding within the parent single-bow violin phrase
            } else if (this.instrument === 'violin' && item.bowPhraseNotes?.length) {
              const points = [
                { hz, offsetSec: 0 },
                ...item.bowPhraseNotes.map((pn) => ({
                  hz: this.resolveSwaraHz(pn.event),
                  offsetSec: pn.beatOffset * noteSecPerBeat,
                })),
              ];
              const bowDurSec = (item.bowTotalBeats || item.sustainTotalBeats || item.durBeats) * noteSecPerBeat;
              const playDur = bowDurSec > 0.14 ? bowDurSec - 0.02 : bowDurSec * 0.94;
              this.triggerViolinBowPhrase(points, t, playDur);
            } else {
              const soundDurSec = (item.sustainTotalBeats || item.durBeats) * noteSecPerBeat;
              const playDur = soundDurSec > 0.14 ? soundDurSec - 0.02 : soundDurSec * 0.94;
              this.triggerSwara(hz, t, playDur, item.event);
            }
          }
        }

        const delayMs = Math.max(0, (t - now) * 1000);
        const capturedItem = item;
        const timer = setTimeout(() => {
          if (!this.isPlaying) return;
          if (this.lastAnnouncedStep !== capturedItem.step.stepIndex) {
            this.lastAnnouncedStep = capturedItem.step.stepIndex;
            this.onStepChange?.(capturedItem.step);
          }
          this.onEvent?.({ step: capturedItem.step, event: capturedItem.event });
        }, delayMs);
        this.uiTimers.push(timer);

        this.nextNoteTime += durSec;
        this.nextIndex++;
      }

      if (this.nextIndex >= this.flatQueue.length && this.isPlaying) {
        const finishDelay = Math.max(50, (this.nextNoteTime - now) * 1000 + 80);
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
        const endTimer = setTimeout(() => {
          this.stop();
          this.onComplete?.();
        }, finishDelay);
        this.uiTimers.push(endTimer);
      }
    };

    tick();
    this.schedulerTimer = setInterval(tick, lookaheadMs);
  }
}
