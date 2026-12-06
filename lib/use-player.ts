"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Ensemble, type Instrument } from "./audio";
import { grooveHits, type PatternId } from "./groove";
import type { RealizedChord } from "./theory";

export type Cursor = { index: number; beat: number; pass: number };

type Options = {
  chords: RealizedChord[];
  bpm: number;
  instrument: Instrument;
  metronome: boolean;
  loopLimit: number;
  pattern: PatternId;
  route: string;
  volume: number;
};

export function usePlayer({
  chords,
  bpm,
  instrument,
  metronome,
  loopLimit,
  pattern,
  route,
  volume,
}: Options) {
  const ensembleRef = useRef<Ensemble | null>(null);
  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState<Cursor>({ index: 0, beat: -1, pass: 0 });
  const [doneMessage, setDoneMessage] = useState("");
  const [audioError, setAudioError] = useState("");
  const chordsRef = useRef(chords);
  const optsRef = useRef({ bpm, instrument, metronome, loopLimit, pattern });

  useEffect(() => {
    chordsRef.current = chords;
    optsRef.current = { bpm, instrument, metronome, loopLimit, pattern };
  });

  const getEnsemble = useCallback(() => {
    if (!ensembleRef.current) ensembleRef.current = new Ensemble();
    return ensembleRef.current;
  }, []);

  useEffect(() => {
    getEnsemble().setVolume(volume);
  }, [getEnsemble, volume]);

  const unlock = useCallback(() => {
    try {
      getEnsemble().ensure();
      setAudioError("");
      return true;
    } catch {
      setAudioError("no-audio");
      return false;
    }
  }, [getEnsemble]);

  const preview = useCallback(
    (chord: RealizedChord) => {
      if (!unlock()) return;
      getEnsemble().preview(chord.midis, optsRef.current.instrument);
    },
    [getEnsemble, unlock],
  );

  const toggle = useCallback(() => {
    if (!unlock()) return;
    setDoneMessage("");
    setPlaying((current) => {
      if (!current) setCursor({ index: 0, beat: 0, pass: 1 });
      return !current;
    });
  }, [unlock]);

  const bell = useCallback(() => {
    if (!ensembleRef.current?.ctx) return;
    try {
      ensembleRef.current.bell();
    } catch {
      // The timer still moves if the chime cannot play.
    }
  }, []);

  useEffect(() => {
    const ensemble = getEnsemble();
    if (!playing) {
      ensemble.stopAll();
      return;
    }
    const ctx = ensemble.ensure();
    let nextTime = ctx.currentTime + 0.05;
    let step = 0;
    let dead = false;
    let stopAt = Number.POSITIVE_INFINITY;
    const events: { index: number; time: number; dur: number; pass: number }[] = [];
    let shown = { index: -1, beat: -2, pass: -1 };

    const schedule = () => {
      if (dead) return;
      const options = optsRef.current;
      const list = chordsRef.current;
      if (list.length === 0) return;
      const beatDur = 60 / options.bpm;
      const bar = beatDur * 4;
      while (nextTime < ctx.currentTime + 0.28) {
        const index = step % list.length;
        const pass = Math.floor(step / list.length) + 1;
        if (options.loopLimit > 0 && pass > options.loopLimit) {
          stopAt = nextTime;
          return;
        }
        for (const hit of grooveHits(options.pattern, list[index].midis, beatDur)) {
          ensemble.playChord(hit.midis, nextTime + hit.at, hit.dur, options.instrument);
        }
        if (options.metronome) {
          for (let beat = 0; beat < 4; beat += 1) {
            ensemble.click(nextTime + beat * beatDur, beat === 0);
          }
        }
        events.push({ index, time: nextTime, dur: bar, pass });
        if (events.length > 16) events.splice(0, events.length - 16);
        nextTime += bar;
        step += 1;
      }
    };

    schedule();
    const timer = window.setInterval(schedule, 50);
    let frame = 0;
    const draw = () => {
      if (dead) return;
      const now = ctx.currentTime;
      let active: (typeof events)[number] | null = null;
      for (let i = events.length - 1; i >= 0; i -= 1) {
        const event = events[i];
        if (now >= event.time && now < event.time + event.dur) {
          active = event;
          break;
        }
      }
      if (active) {
        const beatDur = 60 / optsRef.current.bpm;
        const beat = Math.min(3, Math.max(0, Math.floor((now - active.time) / beatDur)));
        if (active.index !== shown.index || active.pass !== shown.pass || beat !== shown.beat) {
          shown = { index: active.index, beat, pass: active.pass };
          setCursor(shown);
        }
      }
      if (now >= stopAt) {
        dead = true;
        const limit = optsRef.current.loopLimit;
        setDoneMessage(`done:${limit}`);
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      dead = true;
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      ensemble.stopAll();
    };
  }, [getEnsemble, playing, route]);

  useEffect(() => () => ensembleRef.current?.close(), []);

  const clearDone = useCallback(() => setDoneMessage(""), []);

  return {
    playing,
    cursor,
    doneMessage,
    audioError,
    toggle,
    preview,
    bell,
    prime: unlock,
    clearDone,
  };
}
