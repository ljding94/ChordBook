import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  KEYS,
  OPEN_SHAPES,
  PITCH_CLASS,
  PROGRESSIONS,
  STARTERS,
  chordPitchClasses,
  chordSymbol,
  fretsToPitchClasses,
  guitarShape,
  pretty,
  realizeProgression,
  voiceMidis,
  type Quality,
} from "./theory.ts";

const SUFFIX: Record<string, Quality> = {
  "": "maj",
  m: "min",
  dim: "dim",
  "7": "7",
  maj7: "maj7",
  m7: "m7",
  m9: "m9",
  add9: "add9",
  sus4: "sus4",
  m7b5: "m7b5",
};

function parseSymbol(symbol: string) {
  const [body, bass] = symbol.split("/");
  const match = /^([A-G](?:#|b)?)(.*)$/.exec(body);
  assert.ok(match, symbol);
  const quality = SUFFIX[match[2]];
  assert.ok(quality, `${symbol} suffix ${match[2]}`);
  return { root: match[1], quality, bass };
}

function assertPlayable(symbol: string, frets: number[]) {
  const { root, quality, bass } = parseSymbol(symbol);
  const rootPc = PITCH_CLASS[root];
  const allowed = new Set(chordPitchClasses(rootPc, quality));
  const sounded = fretsToPitchClasses(frets);
  for (const pc of sounded) {
    assert.ok(allowed.has(pc), `${symbol} has a pitch outside the chord`);
  }
  assert.ok(sounded.includes(rootPc), `${symbol} is missing the root`);
  const intervals = chordPitchClasses(rootPc, quality);
  const third = (rootPc + (quality === "sus4" ? 5 : quality === "min" || quality === "m7" || quality === "m9" || quality === "dim" || quality === "m7b5" ? 3 : 4)) % 12;
  assert.ok(sounded.includes(third), `${symbol} is missing its third or fourth`);
  if (quality === "7" || quality === "maj7" || quality === "m7" || quality === "m9" || quality === "m7b5") {
    const seventh = quality === "maj7" ? (rootPc + 11) % 12 : (rootPc + 10) % 12;
    assert.ok(sounded.includes(seventh), `${symbol} is missing its seventh`);
  }
  if (quality === "add9" || quality === "m9") {
    assert.ok(sounded.includes((rootPc + 2) % 12), `${symbol} is missing its ninth`);
  }
  if (quality === "sus4") {
    const majorThird = (rootPc + 4) % 12;
    assert.ok(!sounded.includes(majorThird), `${symbol} sus4 still has a major third`);
  }
  if (bass) assert.ok(sounded.includes(PITCH_CLASS[bass]), `${symbol} is missing the bass note`);
  assert.ok(intervals.length > 0);
}

describe("chord progressions", () => {
  it("keeps the twelve templates", () => {
    const classics = PROGRESSIONS.filter((item) => item.shelf !== "alt");
    assert.equal(classics.length, 12);
    assert.equal(STARTERS.length, 4);
    assert.deepEqual(
      classics.map((item) => item.index),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    );
    assert.equal(PROGRESSIONS.find((item) => item.id === "royal")?.name, "日系王道");
  });

  it("spells the pop loop in guitar keys", () => {
    const pop = PROGRESSIONS[0];
    assert.deepEqual(
      realizeProgression(pop, "C", "triad").map((chord) => chord.symbol),
      ["C", "G", "Am", "F"],
    );
    assert.deepEqual(
      realizeProgression(pop, "G", "triad").map((chord) => chord.symbol),
      ["G", "D", "Em", "C"],
    );
    assert.deepEqual(
      realizeProgression(pop, "D", "triad").map((chord) => chord.symbol),
      ["D", "A", "Bm", "G"],
    );
  });

  it("colors the same loop three ways", () => {
    const pop = PROGRESSIONS[0];
    assert.deepEqual(
      realizeProgression(pop, "C", "indie").map((chord) => chord.symbol),
      ["Cmaj7", "G/B", "Am7", "Fmaj7"],
    );
    assert.deepEqual(
      realizeProgression(pop, "C", "acoustic").map((chord) => chord.symbol),
      ["Cadd9", "G", "Am7", "Fmaj7"],
    );
    assert.deepEqual(
      realizeProgression(pop, "G", "indie").map((chord) => chord.symbol),
      ["Gmaj7", "D/F#", "Em7", "Cmaj7"],
    );
  });

  it("keeps the royal road and the jazz turnaround", () => {
    const royal = PROGRESSIONS.find((item) => item.id === "royal");
    const jazz = PROGRESSIONS.find((item) => item.id === "jazz");
    assert.ok(royal && jazz);
    assert.deepEqual(
      realizeProgression(royal, "C", "triad").map((chord) => chord.symbol),
      ["F", "G", "Em", "Am"],
    );
    const komuro = PROGRESSIONS.find((item) => item.id === "komuro");
    assert.ok(komuro);
    assert.deepEqual(
      realizeProgression(komuro, "C", "triad").map((chord) => chord.symbol),
      ["Am", "F", "G", "C"],
    );
    assert.deepEqual(
      realizeProgression(jazz, "C", "acoustic").map((chord) => chord.symbol),
      ["Dm7", "G7", "Cmaj7"],
    );
    assert.deepEqual(
      realizeProgression(jazz, "D", "triad").map((chord) => chord.symbol),
      ["Em7", "A7", "Dmaj7"],
    );
  });

  it("spells flat keys without leaving the signature", () => {
    const pop = PROGRESSIONS[0];
    assert.deepEqual(
      realizeProgression(pop, "Bb", "triad").map((chord) => chord.symbol),
      ["Bb", "F", "Gm", "Eb"],
    );
    assert.deepEqual(
      realizeProgression(pop, "F", "indie").map((chord) => chord.symbol),
      ["Fmaj7", "C/E", "Dm7", "Bbmaj7"],
    );
    const canon = PROGRESSIONS.find((item) => item.id === "canon");
    assert.ok(canon);
    assert.equal(realizeProgression(canon, "C", "triad").length, 8);
    assert.deepEqual(
      realizeProgression(canon, "C", "triad").map((chord) => chord.symbol),
      ["C", "G", "Am", "Em", "F", "C", "F", "G"],
    );
  });

  it("voices C major around middle C, with the bass an octave lower", () => {
    assert.deepEqual(voiceMidis(0, "maj", 1), [48, 55, 60, 64]);
  });

  it("keeps G major around middle C instead of stacking above it", () => {
    assert.deepEqual(voiceMidis(7, "maj", 1), [43, 55, 59, 62]);
  });

  it("pretty-prints accidentals without touching chord quality letters", () => {
    assert.equal(pretty("Bbmaj7"), "B♭maj7");
    assert.equal(pretty("F#m"), "F♯m");
    assert.equal(pretty("Am7"), "Am7");
    assert.equal(pretty(chordSymbol("B", "m7b5")), "Bm7♭5");
  });
});

describe("guitar shapes", () => {
  it("only sounds chord tones", () => {
    for (const [symbol, frets] of Object.entries(OPEN_SHAPES)) {
      assert.equal(frets.length, 6, symbol);
      assertPlayable(symbol, frets);
    }
  });

  it("builds a low barre when there is no open shape", () => {
    const bb = guitarShape("Bb", PITCH_CLASS.Bb, "maj", 1);
    const fSharpMinor = guitarShape("F#m", PITCH_CLASS["F#"], "min", 1);
    assert.ok(bb && fSharpMinor);
    assertPlayable("Bb", bb.frets);
    assertPlayable("F#m", fSharpMinor.frets);
    assert.ok(Math.min(...bb.frets.filter((fret) => fret > 0)) <= 2);
  });

  it("covers every diatonic triad in the guitar keys", () => {
    for (const key of KEYS.filter((item) => item.guitar)) {
      for (const progression of PROGRESSIONS) {
        for (const chord of realizeProgression(progression, key.id, "triad")) {
          if (chord.quality === "dim") continue;
          assert.ok(chord.shape, `${key.id} ${chord.symbol} has no shape`);
          assertPlayable(chord.symbol, chord.shape.frets);
        }
      }
    }
  });
});
