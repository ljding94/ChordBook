export type PatternId = "hold" | "pulse" | "arp" | "strum";

export const PATTERNS: readonly PatternId[] = ["hold", "pulse", "arp", "strum"];

export function isPatternId(value: unknown): value is PatternId {
  return value === "hold" || value === "pulse" || value === "arp" || value === "strum";
}

export type GrooveHit = {
  midis: number[];
  at: number;
  dur: number;
};

/** Attacks inside one bar. `at` and `dur` are seconds from the downbeat. */
export function grooveHits(pattern: PatternId, midis: number[], beatDur: number): GrooveHit[] {
  const notes = [...midis].sort((a, b) => a - b);
  const bar = beatDur * 4;
  if (notes.length === 0) return [];
  if (pattern === "hold") return [{ midis: notes, at: 0, dur: bar * 0.92 }];
  if (pattern === "pulse") {
    return [0, 1, 2, 3].map((beat) => ({
      midis: notes,
      at: beat * beatDur,
      dur: beatDur * 0.8,
    }));
  }
  if (pattern === "arp") {
    const bass = notes[0];
    const upper = notes.slice(1);
    const picks = [
      bass,
      upper[0] ?? bass,
      notes[Math.min(1, notes.length - 1)],
      upper[upper.length - 1] ?? bass,
    ];
    return picks.map((midi, beat) => ({
      midis: [midi],
      at: beat * beatDur,
      dur: beatDur * 0.9,
    }));
  }
  const eighth = beatDur / 2;
  return [0, 2, 3, 5, 6, 7].map((slot) => ({
    midis: notes,
    at: slot * eighth,
    dur: eighth * 0.88,
  }));
}
