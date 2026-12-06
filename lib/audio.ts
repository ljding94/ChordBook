export type Instrument = "keys" | "guitar";

type Source = AudioScheduledSourceNode;

export class Ensemble {
  ctx: AudioContext | null = null;
  volume = 0.85;
  private master: GainNode | null = null;
  private destination: DynamicsCompressorNode | null = null;
  private reverb: GainNode | null = null;
  private loopSources: Source[] = [];
  private previewSources: Source[] = [];

  ensure() {
    if (typeof window === "undefined") {
      throw new Error("Audio is only available in the browser");
    }
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) throw new Error("This browser has no Web Audio");
      const ctx = new Ctx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 2.4;
      comp.attack.value = 0.006;
      comp.release.value = 0.2;
      const master = ctx.createGain();
      master.gain.value = this.volume;
      comp.connect(master);
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.destination = comp;
      this.master = master;
      this.reverb = this.buildReverb(ctx, comp);
    }
    if (this.ctx.state !== "running") void this.ctx.resume();
    return this.ctx;
  }

  setVolume(value: number) {
    this.volume = value;
    if (this.master) this.master.gain.value = value;
  }

  preview(midis: number[], instrument: Instrument) {
    this.stopGroup(this.previewSources);
    const ctx = this.ensure();
    this.previewSources = this.sound(midis, ctx.currentTime + 0.02, 1.25, instrument);
    for (const source of this.previewSources) this.forgetWhenEnded(source, this.previewSources);
  }

  playChord(midis: number[], time: number, duration: number, instrument: Instrument) {
    for (const source of this.sound(midis, time, duration, instrument)) {
      this.loopSources.push(source);
      this.forgetWhenEnded(source, this.loopSources);
    }
  }

  click(time: number, accent: boolean) {
    const ctx = this.ctx;
    const destination = this.destination;
    if (!ctx || !destination) return;
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (accent ? 220 : 140));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = accent ? 2100 : 1250;
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.value = accent ? 0.32 : 0.16;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(time);
    this.loopSources.push(source);
    this.forgetWhenEnded(source, this.loopSources);
  }

  bell() {
    const ctx = this.ensure();
    const now = ctx.currentTime + 0.02;
    for (const source of [
      ...this.tone(523.25, now, 0.85, 0.055, "keys"),
      ...this.tone(784, now, 1.05, 0.04, "keys"),
    ]) {
      this.previewSources.push(source);
      this.forgetWhenEnded(source, this.previewSources);
    }
  }

  stopAll() {
    this.stopGroup(this.loopSources);
    this.stopGroup(this.previewSources);
    this.loopSources = [];
    this.previewSources = [];
  }

  close() {
    this.stopAll();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.destination = null;
    this.reverb = null;
  }

  private buildReverb(ctx: AudioContext, destination: AudioNode) {
    const input = ctx.createGain();
    const wet = ctx.createGain();
    wet.gain.value = 0.2;
    for (const seconds of [0.19, 0.29]) {
      const delay = ctx.createDelay(0.6);
      delay.delayTime.value = seconds;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.26;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 2400;
      input.connect(delay);
      delay.connect(lowpass);
      lowpass.connect(feedback);
      feedback.connect(delay);
      lowpass.connect(wet);
    }
    wet.connect(destination);
    return input;
  }

  private sound(midis: number[], time: number, duration: number, instrument: Instrument) {
    const ordered = [...midis].sort((a, b) => a - b);
    const amp = (instrument === "guitar" ? 0.3 : 0.22) / Math.sqrt(Math.max(1, ordered.length));
    const sources: Source[] = [];
    ordered.forEach((midi, index) => {
      const strum = instrument === "guitar" ? index * 0.024 : 0;
      const noteAmp = amp * (index === 0 ? 1.15 : 1);
      sources.push(
        ...this.tone(midiToFreq(midi), time + strum, duration - strum, noteAmp, instrument),
      );
      if (instrument === "guitar" && index === 0) {
        const burst = this.fretNoise(time + strum, noteAmp);
        if (burst) sources.push(burst);
      }
    });
    return sources;
  }

  private tone(
    freq: number,
    time: number,
    duration: number,
    amp: number,
    instrument: Instrument,
  ): Source[] {
    const ctx = this.ctx;
    const destination = this.destination;
    const reverb = this.reverb;
    if (!ctx || !destination || !reverb || duration <= 0.05) return [];
    const end = time + duration;
    const attackAt = time + Math.min(0.012, duration * 0.28);
    const bodyAt = Math.min(end - 0.015, Math.max(attackAt + 0.012, time + Math.min(0.18, duration * 0.55)));

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    gain.connect(filter);
    filter.connect(destination);
    filter.connect(reverb);
    const sources: Source[] = [];

    if (instrument === "keys") {
      const carrier = ctx.createOscillator();
      const modulator = ctx.createOscillator();
      carrier.type = "sine";
      modulator.type = "sine";
      carrier.frequency.setValueAtTime(freq, time);
      modulator.frequency.value = freq * 2;
      const modAmount = ctx.createGain();
      modAmount.gain.setValueAtTime(freq * 1.45, time);
      modAmount.gain.exponentialRampToValueAtTime(Math.max(1, freq * 0.12), Math.min(time + 0.32, end));
      modulator.connect(modAmount);
      modAmount.connect(carrier.frequency);
      carrier.connect(gain);

      const tine = ctx.createOscillator();
      const tineGain = ctx.createGain();
      tine.type = "sine";
      tine.frequency.value = freq * 2;
      tineGain.gain.setValueAtTime(amp * 0.15, time);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, Math.max(attackAt + 0.01, Math.min(time + 0.16, end)));
      tine.connect(tineGain);
      tineGain.connect(filter);

      filter.frequency.setValueAtTime(2800, time);
      filter.frequency.exponentialRampToValueAtTime(900, time + duration);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(amp, attackAt);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.46), bodyAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      carrier.start(time);
      modulator.start(time);
      tine.start(time);
      carrier.stop(time + duration + 0.02);
      modulator.stop(time + duration + 0.02);
      tine.stop(time + duration + 0.02);
      sources.push(carrier, modulator, tine);
    } else {
      const pluck = ctx.createOscillator();
      const body = ctx.createOscillator();
      pluck.type = "triangle";
      body.type = "sine";
      pluck.frequency.value = freq;
      body.frequency.value = freq;
      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(amp * 0.42, time);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      body.connect(bodyGain);
      bodyGain.connect(filter);
      pluck.connect(gain);
      filter.frequency.setValueAtTime(3200, time);
      filter.frequency.exponentialRampToValueAtTime(680, Math.max(attackAt, Math.min(time + 0.4, end)));
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(amp, attackAt);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.3), bodyAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      pluck.start(time);
      body.start(time);
      pluck.stop(time + duration + 0.02);
      body.stop(time + duration + 0.02);
      sources.push(pluck, body);
    }

    return sources;
  }

  private fretNoise(time: number, amp: number) {
    const ctx = this.ctx;
    const destination = this.destination;
    if (!ctx || !destination) return null;
    const length = Math.max(1, Math.floor(ctx.sampleRate * 0.02));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = amp * 0.28;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(time);
    return source;
  }

  private forgetWhenEnded(source: Source, group: Source[]) {
    source.onended = () => {
      const index = group.indexOf(source);
      if (index >= 0) group.splice(index, 1);
    };
  }

  private stopGroup(group: Source[]) {
    const time = this.ctx?.currentTime ?? 0;
    for (const source of group) {
      try {
        source.stop(time);
      } catch {
        // Already stopped.
      }
    }
  }
}

function midiToFreq(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12);
}
