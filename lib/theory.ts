export type Degree = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Quality =
  | "maj"
  | "min"
  | "dim"
  | "7"
  | "maj7"
  | "m7"
  | "m9"
  | "add9"
  | "sus4"
  | "m7b5";

export type Bass = 1 | 3 | 5;

export type VoicingChoice = {
  quality: Quality;
  bass: Bass;
};

export type PresetId = "triad" | "indie" | "acoustic";

export type KeyId =
  | "C"
  | "G"
  | "D"
  | "A"
  | "E"
  | "F"
  | "Bb"
  | "Eb"
  | "Ab"
  | "Db"
  | "Gb"
  | "B";

export type Step = {
  degree: Degree;
  roman: string;
  /** Set when the progression itself is an extended chord, as in ii7–V7–Imaj7. */
  quality?: Quality;
};

export type Progression = {
  id: string;
  index: number;
  name: string;
  mood: string;
  blurb: string;
  steps: Step[];
  /** "alt" stays out of the numbered twelve. "custom" is one the player saved. */
  shelf?: "alt" | "custom";
};

export type GuitarShape = {
  frets: number[];
  label: string;
};

export type RealizedChord = {
  roman: string;
  symbol: string;
  degree: Degree;
  quality: Quality;
  bass: Bass;
  rootName: string;
  rootPc: number;
  feel: string;
  common: boolean;
  midis: number[];
  shape: GuitarShape | null;
};

export const PITCH_CLASS: Record<string, number> = {
  C: 0,
  "B#": 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  "E#": 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  "7": [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m9: [0, 3, 7, 10, 14],
  add9: [0, 4, 7, 14],
  sus4: [0, 5, 7],
  m7b5: [0, 3, 6, 10],
};

const SUFFIX: Record<Quality, string> = {
  maj: "",
  min: "m",
  dim: "dim",
  "7": "7",
  maj7: "maj7",
  m7: "m7",
  m9: "m9",
  add9: "add9",
  sus4: "sus4",
  m7b5: "m7b5",
};

export const DEGREE_ROMAN: Record<Degree, string> = {
  1: "I",
  2: "ii",
  3: "iii",
  4: "IV",
  5: "V",
  6: "vi",
  7: "vii°",
};

export const FEEL: Record<Degree, string> = {
  1: "稳定、回家",
  2: "过渡、准备",
  3: "柔和、细腻",
  4: "展开、舒展",
  5: "张力、期待",
  6: "抒情、忧伤",
  7: "不稳定、紧张",
};

export const COMMON_DEGREES = new Set<Degree>([1, 4, 5, 6]);

export const KEYS: readonly {
  id: KeyId;
  guitar: boolean;
  spelling: readonly string[];
}[] = [
  { id: "C", guitar: true, spelling: ["C", "D", "E", "F", "G", "A", "B"] },
  { id: "G", guitar: true, spelling: ["G", "A", "B", "C", "D", "E", "F#"] },
  { id: "D", guitar: true, spelling: ["D", "E", "F#", "G", "A", "B", "C#"] },
  { id: "A", guitar: true, spelling: ["A", "B", "C#", "D", "E", "F#", "G#"] },
  { id: "E", guitar: true, spelling: ["E", "F#", "G#", "A", "B", "C#", "D#"] },
  { id: "F", guitar: false, spelling: ["F", "G", "A", "Bb", "C", "D", "E"] },
  { id: "Bb", guitar: false, spelling: ["Bb", "C", "D", "Eb", "F", "G", "A"] },
  { id: "Eb", guitar: false, spelling: ["Eb", "F", "G", "Ab", "Bb", "C", "D"] },
  { id: "Ab", guitar: false, spelling: ["Ab", "Bb", "C", "Db", "Eb", "F", "G"] },
  { id: "Db", guitar: false, spelling: ["Db", "Eb", "F", "Gb", "Ab", "Bb", "C"] },
  { id: "Gb", guitar: false, spelling: ["Gb", "Ab", "Bb", "Cb", "Db", "Eb", "F"] },
  { id: "B", guitar: false, spelling: ["B", "C#", "D#", "E", "F#", "G#", "A#"] },
];

export const PRESETS: readonly {
  id: PresetId;
  name: string;
  hint: string;
}[] = [
  { id: "triad", name: "三和弦", hint: "普通流行，先把进行听清楚" },
  { id: "indie", name: "独立民谣", hint: "大七、小七，五级落到三音" },
  { id: "acoustic", name: "木吉他", hint: "加九和大七，颜色更亮" },
];

export const PROGRESSIONS: readonly Progression[] = [
  {
    id: "pop",
    index: 1,
    name: "万能流行",
    mood: "温暖",
    blurb: "温暖、流畅。副歌里很安全的一条路。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 5, roman: "V" },
      { degree: 6, roman: "vi" },
      { degree: 4, roman: "IV" },
    ],
  },
  {
    id: "sad",
    index: 2,
    name: "忧伤流行",
    mood: "感伤",
    blurb: "感伤、怀旧。适合慢慢唱的歌。",
    steps: [
      { degree: 6, roman: "vi" },
      { degree: 4, roman: "IV" },
      { degree: 1, roman: "I" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "nostalgia",
    index: 3,
    name: "经典怀旧",
    mood: "复古",
    blurb: "复古、浪漫。经典情歌的骨架。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 6, roman: "vi" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "folk",
    index: 4,
    name: "现代民谣",
    mood: "开阔",
    blurb: "自然、开阔。木吉他一弹就舒服。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 4, roman: "IV" },
      { degree: 6, roman: "vi" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "bright",
    index: 5,
    name: "明亮流行",
    mood: "轻快",
    blurb: "轻松、明亮。节奏可以快一点。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
      { degree: 4, roman: "IV" },
    ],
  },
  {
    id: "royal",
    index: 6,
    name: "日系王道",
    mood: "青春",
    blurb: "先拉开，再轻轻落回来。副歌和间奏都好用。",
    steps: [
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
      { degree: 3, roman: "iii" },
      { degree: 6, roman: "vi" },
    ],
  },
  {
    id: "tender",
    index: 7,
    name: "柔和抒情",
    mood: "温柔",
    blurb: "温柔、细腻。讲故事、唱情歌都可以。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 3, roman: "iii" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "indie-folk",
    index: 8,
    name: "独立民谣",
    mood: "朴素",
    blurb: "简单、安静。主歌不必更复杂。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 5, roman: "V" },
      { degree: 4, roman: "IV" },
      { degree: 1, roman: "I" },
    ],
  },
  {
    id: "tense",
    index: 9,
    name: "忧郁小调",
    mood: "紧张",
    blurb: "忧郁，而且有一点紧。",
    steps: [
      { degree: 6, roman: "vi" },
      { degree: 5, roman: "V" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "jazz",
    index: 10,
    name: "经典爵士",
    mood: "成熟",
    blurb: "成熟、松弛。爵士和轻柔流行都用得上。",
    steps: [
      { degree: 2, roman: "ii7", quality: "m7" },
      { degree: 5, roman: "V7", quality: "7" },
      { degree: 1, roman: "Imaj7", quality: "maj7" },
    ],
  },
  {
    id: "cadence",
    index: 11,
    name: "经典终止",
    mood: "稳定",
    blurb: "稳。有句号，适合收尾。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
      { degree: 1, roman: "I" },
    ],
  },
  {
    id: "canon",
    index: 12,
    name: "卡农进行",
    mood: "推进",
    blurb: "一层一层往前走。旋律可以拉得很长。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 5, roman: "V" },
      { degree: 6, roman: "vi" },
      { degree: 3, roman: "iii" },
      { degree: 4, roman: "IV" },
      { degree: 1, roman: "I" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "komuro",
    index: 13,
    shelf: "alt",
    name: "小室进行",
    mood: "冲劲",
    blurb: "和王道是近亲，最后落到主和弦，副歌会往上冲。",
    steps: [
      { degree: 6, roman: "vi" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
      { degree: 1, roman: "I" },
    ],
  },
  {
    id: "circle",
    index: 14,
    shelf: "alt",
    name: "循环进行",
    mood: "顺",
    blurb: "从小和弦一路转回主和弦。爵士和流行都走这条。",
    steps: [
      { degree: 6, roman: "vi" },
      { degree: 2, roman: "ii" },
      { degree: 5, roman: "V" },
      { degree: 1, roman: "I" },
    ],
  },
  {
    id: "turnaround",
    index: 15,
    shelf: "alt",
    name: "转圈",
    mood: "摇摆",
    blurb: "主歌里转一圈，再回到开头。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 6, roman: "vi" },
      { degree: 2, roman: "ii" },
      { degree: 5, roman: "V" },
    ],
  },
  {
    id: "climb",
    index: 16,
    shelf: "alt",
    name: "往上走",
    mood: "抬升",
    blurb: "一级一级抬起来。一段想慢慢推上去的时候用。",
    steps: [
      { degree: 1, roman: "I" },
      { degree: 2, roman: "ii" },
      { degree: 4, roman: "IV" },
      { degree: 5, roman: "V" },
    ],
  },
];

/** Other loops that can stand in for this one, in the same key. */
export const ALTERNATIVES: Record<string, readonly string[]> = {
  pop: ["sad", "folk", "komuro", "royal"],
  sad: ["pop", "komuro", "circle", "tense"],
  nostalgia: ["turnaround", "sad", "folk", "canon"],
  folk: ["pop", "bright", "climb", "nostalgia"],
  bright: ["cadence", "climb", "folk", "pop"],
  royal: ["komuro", "tender", "circle", "pop"],
  tender: ["royal", "canon", "turnaround", "pop"],
  "indie-folk": ["cadence", "bright", "climb", "pop"],
  tense: ["sad", "circle", "royal", "komuro"],
  jazz: ["turnaround", "circle", "cadence", "canon"],
  cadence: ["bright", "indie-folk", "jazz", "pop"],
  canon: ["tender", "pop", "royal", "circle"],
  komuro: ["royal", "sad", "pop", "circle"],
  circle: ["jazz", "komuro", "turnaround", "royal"],
  turnaround: ["nostalgia", "jazz", "circle", "tender"],
  climb: ["folk", "bright", "indie-folk", "pop"],
};

export function alternativesFor(id: string): Progression[] {
  return (ALTERNATIVES[id] ?? []).flatMap((altId) => {
    const found = PROGRESSIONS.find((item) => item.id === altId);
    return found ? [found] : [];
  });
}

export const STARTERS: readonly {
  id: string;
  progressionId: string;
  preset: PresetId;
  title: string;
  kicker: string;
}[] = [
  { id: "warm", progressionId: "pop", preset: "triad", title: "温暖", kicker: "先练" },
  { id: "sad", progressionId: "sad", preset: "triad", title: "忧伤", kicker: "先练" },
  { id: "royal", progressionId: "royal", preset: "triad", title: "青春浪漫", kicker: "王道" },
  { id: "modern", progressionId: "pop", preset: "indie", title: "现代民谣", kicker: "先练" },
];

export const COLOR_SWAPS: readonly { degree: Degree; qualities: Quality[] }[] = [
  { degree: 1, qualities: ["maj7", "add9"] },
  { degree: 2, qualities: ["m7", "m9"] },
  { degree: 3, qualities: ["m7"] },
  { degree: 4, qualities: ["maj7", "add9"] },
  { degree: 5, qualities: ["sus4", "add9", "7"] },
  { degree: 6, qualities: ["m7", "m9"] },
];

const NATURAL: Record<Degree, Quality> = {
  1: "maj",
  2: "min",
  3: "min",
  4: "maj",
  5: "maj",
  6: "min",
  7: "dim",
};

const STRING_OPEN = [4, 9, 2, 7, 11, 4];

/** Open and campfire shapes, keyed by the ASCII chord symbol. */
export const OPEN_SHAPES: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0],
  Cm: [-1, 3, 5, 5, 4, 3],
  Cmaj7: [-1, 3, 2, 0, 0, 0],
  Cadd9: [-1, 3, 2, 0, 3, 0],
  C7: [-1, 3, 2, 3, 1, 0],
  Csus4: [-1, 3, 3, 0, 1, 1],
  "C/E": [0, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Dm: [-1, -1, 0, 2, 3, 1],
  Dmaj7: [-1, -1, 0, 2, 2, 2],
  D7: [-1, -1, 0, 2, 1, 2],
  Dm7: [-1, -1, 0, 2, 1, 1],
  Dm9: [-1, 5, 3, 5, 5, -1],
  Dsus4: [-1, -1, 0, 2, 3, 3],
  Dadd9: [-1, 5, 4, 2, 3, 0],
  "D/F#": [2, -1, 0, 2, 3, 2],
  E: [0, 2, 2, 1, 0, 0],
  Em: [0, 2, 2, 0, 0, 0],
  E7: [0, 2, 0, 1, 0, 0],
  Em7: [0, 2, 0, 0, 0, 0],
  Em9: [0, 2, 0, 0, 0, 2],
  Emaj7: [0, 2, 1, 1, 0, 0],
  Esus4: [0, 2, 2, 2, 0, 0],
  "E/G#": [4, 2, 2, 1, 0, 0],
  F: [1, 3, 3, 2, 1, 1],
  Fm: [1, 3, 3, 1, 1, 1],
  Fmaj7: [-1, -1, 3, 2, 1, 0],
  Fadd9: [1, 3, 3, 2, 1, 3],
  "F/A": [-1, 0, 3, 2, 1, 1],
  G: [3, 2, 0, 0, 0, 3],
  G7: [3, 2, 0, 0, 0, 1],
  Gmaj7: [3, 2, 0, 0, 0, 2],
  Gsus4: [3, -1, 0, 0, 1, 3],
  Gadd9: [3, 0, 0, 2, 0, 3],
  "G/B": [-1, 2, 0, 0, 0, 3],
  A: [-1, 0, 2, 2, 2, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  Am7: [-1, 0, 2, 0, 1, 0],
  Am9: [-1, 0, 5, 5, 0, 0],
  A7: [-1, 0, 2, 0, 2, 0],
  Amaj7: [-1, 0, 2, 1, 2, 0],
  Asus4: [-1, 0, 2, 2, 3, 0],
  Aadd9: [-1, 0, 2, 4, 2, 0],
  B7: [-1, 2, 1, 2, 0, 2],
  Bm: [-1, 2, 4, 4, 3, 2],
  Bdim: [-1, 2, 3, 4, 3, -1],
};

const BARRE: Partial<Record<Quality, { e?: number[]; a?: number[] }>> = {
  maj: { e: [0, 2, 2, 1, 0, 0], a: [-1, 0, 2, 2, 2, 0] },
  min: { e: [0, 2, 2, 0, 0, 0], a: [-1, 0, 2, 2, 1, 0] },
  "7": { e: [0, 2, 0, 1, 0, 0], a: [-1, 0, 2, 0, 2, 0] },
  maj7: { e: [0, 2, 1, 1, 0, 0], a: [-1, 0, 2, 1, 2, 0] },
  m7: { e: [0, 2, 0, 0, 0, 0], a: [-1, 0, 2, 0, 1, 0] },
  sus4: { e: [0, 2, 2, 2, 0, 0], a: [-1, 0, 2, 2, 3, 0] },
  dim: { a: [-1, 0, 1, 2, 1, -1] },
};

export function isKeyId(value: string | null | undefined): value is KeyId {
  return KEYS.some((key) => key.id === value);
}

export function isPresetId(value: string | null | undefined): value is PresetId {
  return value === "triad" || value === "indie" || value === "acoustic";
}

export function getKey(id: KeyId) {
  const key = KEYS.find((item) => item.id === id);
  if (!key) throw new Error(`Unknown key ${id}`);
  return key;
}

export function progressionById(id: string) {
  return PROGRESSIONS.find((item) => item.id === id) ?? PROGRESSIONS[0];
}

export function pretty(symbol: string) {
  return symbol.replaceAll("b", "♭").replaceAll("#", "♯");
}

export function naturalQuality(degree: Degree): Quality {
  return NATURAL[degree];
}

export function chordSymbol(root: string, quality: Quality, bassName?: string) {
  const body = `${root}${SUFFIX[quality]}`;
  if (bassName && bassName !== root) return `${body}/${bassName}`;
  return body;
}

export function spellPc(pc: number, spelling: readonly string[]) {
  const norm = (pc + 12) % 12;
  for (const note of spelling) {
    if (PITCH_CLASS[note] === norm) return note;
  }
  const flats = spelling.some((note) => note.includes("b"));
  return (flats ? FLAT_NAMES : SHARP_NAMES)[norm];
}

export function chordPitchClasses(rootPc: number, quality: Quality) {
  return [...new Set(INTERVALS[quality].map((interval) => (rootPc + interval) % 12))].sort(
    (a, b) => a - b,
  );
}

export function fretsToPitchClasses(frets: number[]) {
  const sounded = new Set<number>();
  frets.forEach((fret, index) => {
    if (fret >= 0) sounded.add((STRING_OPEN[index] + fret) % 12);
  });
  return [...sounded].sort((a, b) => a - b);
}

/** Nearest MIDI note to middle C (C4, MIDI 60). F♯, a tie, stays below it. */
function nearestMiddleC(pitchClass: number) {
  const pc = (pitchClass + 12) % 12;
  const above = 60 + pc;
  const below = above - 12;
  return above - 60 < 60 - below ? above : below;
}

export function voiceMidis(rootPc: number, quality: Quality, bass: Bass) {
  const intervals = INTERVALS[quality];
  const bassInterval = bass === 1 ? 0 : bass === 3 ? intervals[1] : intervals[2];
  const notes = new Set(intervals.map((interval) => nearestMiddleC(rootPc + interval)));
  notes.add(nearestMiddleC(rootPc + bassInterval) - 12);
  return [...notes].sort((a, b) => a - b);
}

function shapeLabel(frets: number[]) {
  const positives = frets.filter((fret) => fret > 0);
  if (positives.length === 0) return "空弦";
  const min = Math.min(...positives);
  const max = Math.max(...positives);
  const barred = frets.filter((fret) => fret === min).length >= 3 && min > 0 && !frets.includes(0);
  if (barred) return `第 ${min} 品横按`;
  if (frets.includes(0) || max <= 3) return "空弦";
  return `第 ${min} 品`;
}

function barreShape(rootPc: number, quality: Quality): GuitarShape | null {
  const spec = BARRE[quality];
  if (!spec) return null;
  const eFret = (rootPc - 4 + 12) % 12;
  const aFret = (rootPc - 9 + 12) % 12;
  const options: { frets: number[]; fret: number; form: "E" | "A" }[] = [];

  const push = (offsets: number[] | undefined, fret: number, form: "E" | "A") => {
    if (!offsets || fret === 0) return;
    options.push({
      frets: offsets.map((offset) => (offset < 0 ? -1 : offset + fret)),
      fret,
      form,
    });
  };

  push(spec.e, eFret, "E");
  push(spec.a, aFret, "A");
  if (options.length === 0) return null;
  options.sort((a, b) => a.fret - b.fret);
  const best = options[0];
  return {
    frets: best.frets,
    label: `${best.form} 型 · 第 ${best.fret} 品横按`,
  };
}

export function guitarShape(
  symbol: string,
  rootPc: number,
  quality: Quality,
  bass: Bass,
): GuitarShape | null {
  const known = OPEN_SHAPES[symbol];
  if (known) return { frets: known, label: shapeLabel(known) };
  if (bass !== 1) return null;
  return barreShape(rootPc, quality);
}

export function cycleOptions(degree: Degree): VoicingChoice[] {
  const options: Record<Degree, VoicingChoice[]> = {
    1: [
      { quality: "maj", bass: 1 },
      { quality: "maj7", bass: 1 },
      { quality: "add9", bass: 1 },
    ],
    2: [
      { quality: "min", bass: 1 },
      { quality: "m7", bass: 1 },
      { quality: "m9", bass: 1 },
    ],
    3: [
      { quality: "min", bass: 1 },
      { quality: "m7", bass: 1 },
    ],
    4: [
      { quality: "maj", bass: 1 },
      { quality: "maj7", bass: 1 },
      { quality: "add9", bass: 1 },
    ],
    5: [
      { quality: "maj", bass: 1 },
      { quality: "sus4", bass: 1 },
      { quality: "add9", bass: 1 },
      { quality: "7", bass: 1 },
      { quality: "maj", bass: 3 },
    ],
    6: [
      { quality: "min", bass: 1 },
      { quality: "m7", bass: 1 },
      { quality: "m9", bass: 1 },
    ],
    7: [
      { quality: "dim", bass: 1 },
      { quality: "m7b5", bass: 1 },
    ],
  };
  return options[degree];
}

export function nextChoice(degree: Degree, current: VoicingChoice): VoicingChoice {
  const options = cycleOptions(degree);
  const index = options.findIndex(
    (option) => option.quality === current.quality && option.bass === current.bass,
  );
  return options[(index + 1) % options.length];
}

function locked(step: Step) {
  return step.quality && step.quality !== "maj" && step.quality !== "min" && step.quality !== "dim";
}

export function choiceFor(step: Step, preset: PresetId, override?: VoicingChoice): VoicingChoice {
  if (override) return override;
  if (locked(step) && step.quality) return { quality: step.quality, bass: 1 };
  if (preset === "triad") return { quality: step.quality ?? NATURAL[step.degree], bass: 1 };
  if (preset === "indie") {
    const indie: Record<Degree, VoicingChoice> = {
      1: { quality: "maj7", bass: 1 },
      2: { quality: "m7", bass: 1 },
      3: { quality: "m7", bass: 1 },
      4: { quality: "maj7", bass: 1 },
      5: { quality: "maj", bass: 3 },
      6: { quality: "m7", bass: 1 },
      7: { quality: "dim", bass: 1 },
    };
    return indie[step.degree];
  }
  const acoustic: Record<Degree, VoicingChoice> = {
    1: { quality: "add9", bass: 1 },
    2: { quality: "m7", bass: 1 },
    3: { quality: "m7", bass: 1 },
    4: { quality: "maj7", bass: 1 },
    5: { quality: "maj", bass: 1 },
    6: { quality: "m7", bass: 1 },
    7: { quality: "dim", bass: 1 },
  };
  return acoustic[step.degree];
}

function bassNoteName(
  root: string,
  quality: Quality,
  bass: Bass,
  spelling: readonly string[],
) {
  if (bass === 1) return root;
  const rootPc = PITCH_CLASS[root];
  const intervals = INTERVALS[quality];
  const interval = bass === 3 ? intervals[1] : intervals[2];
  return spellPc(rootPc + interval, spelling);
}

export function realizeStep(keyId: KeyId, step: Step, choice: VoicingChoice): RealizedChord {
  const key = getKey(keyId);
  const rootName = key.spelling[step.degree - 1];
  const rootPc = PITCH_CLASS[rootName];
  const bassName = bassNoteName(rootName, choice.quality, choice.bass, key.spelling);
  const symbol = chordSymbol(rootName, choice.quality, bassName);
  return {
    roman: step.roman,
    symbol,
    degree: step.degree,
    quality: choice.quality,
    bass: choice.bass,
    rootName,
    rootPc,
    feel: FEEL[step.degree],
    common: COMMON_DEGREES.has(step.degree),
    midis: voiceMidis(rootPc, choice.quality, choice.bass),
    shape: guitarShape(symbol, rootPc, choice.quality, choice.bass),
  };
}

export function realizeProgression(
  progression: Progression,
  keyId: KeyId,
  preset: PresetId,
  overrides: Record<number, VoicingChoice | undefined> = {},
) {
  return progression.steps.map((step, index) =>
    realizeStep(keyId, step, choiceFor(step, preset, overrides[index])),
  );
}

export const PHASES = [
  {
    id: "play",
    title: "漫弹",
    minutes: 5,
    body: "换几套和弦，跟着节拍循环弹。这一步只找手感，先别唱。",
  },
  {
    id: "hum",
    title: "哼唱",
    minutes: 5,
    body: "留下最好听的一套。一边弹一边随便哼，句子不用完整。",
  },
  {
    id: "write",
    title: "记下",
    minutes: 5,
    body: "抓住哼到的旋律。试着换掉其中一两个和弦，听它往哪边走。",
  },
] as const;

export const PHASE_MS = 5 * 60 * 1000;
export const SESSION_MS = PHASES.length * PHASE_MS;
