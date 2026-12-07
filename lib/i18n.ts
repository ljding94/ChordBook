import type { Degree, PresetId, Progression } from "./theory";
import type { PatternId } from "./groove";

export type Lang = "zh" | "en";

export function isLang(value: unknown): value is Lang {
  return value === "zh" || value === "en";
}

const FEEL_EN: Record<Degree, string> = {
  1: "home",
  2: "passing",
  3: "soft",
  4: "open",
  5: "tension",
  6: "wistful",
  7: "uneasy",
};

const PROGRESSION_EN: Record<string, { name: string; mood: string; blurb: string }> = {
  pop: {
    name: "Pop staple",
    mood: "warm",
    blurb: "Warm and steady. A safe chorus.",
  },
  sad: {
    name: "Sad pop",
    mood: "wistful",
    blurb: "Starts on the relative minor. A natural verse against that chorus.",
  },
  nostalgia: {
    name: "Doo-wop",
    mood: "retro",
    blurb: "Retro and romantic. The old love-song skeleton.",
  },
  folk: {
    name: "Modern folk",
    mood: "open",
    blurb: "Open. Comfortable on acoustic guitar.",
  },
  bright: {
    name: "Bright pop",
    mood: "light",
    blurb: "Light. You can take the tempo up.",
  },
  royal: {
    name: "Royal road",
    mood: "youthful",
    blurb: "Opens out, then settles. Useful in a chorus or a break.",
  },
  komuro: {
    name: "Komuro",
    mood: "lift",
    blurb: "Cousin of the royal road, and it lands on the tonic.",
  },
  circle: {
    name: "Circle",
    mood: "turning",
    blurb: "From the relative minor back home. Jazz and pop both use it.",
  },
  turnaround: {
    name: "Turnaround",
    mood: "swinging",
    blurb: "A verse that turns once and comes back to the start.",
  },
  climb: {
    name: "Climb",
    mood: "rising",
    blurb: "Each chord steps up, when a section should lift.",
  },
  tender: {
    name: "Soft ballad",
    mood: "gentle",
    blurb: "Gentle. Fine for a story or a love song.",
  },
  "indie-folk": {
    name: "Indie folk",
    mood: "plain",
    blurb: "Quiet. A verse does not need more than this.",
  },
  tense: {
    name: "Minor loop",
    mood: "tense",
    blurb: "Moody, and a bit tight. Useful as a bridge.",
  },
  jazz: {
    name: "ii–V–I",
    mood: "grown",
    blurb: "Loose. Jazz and soft pop both use it.",
  },
  cadence: {
    name: "Cadence",
    mood: "settled",
    blurb: "A period. Good for an ending.",
  },
  canon: {
    name: "Canon",
    mood: "forward",
    blurb: "It keeps walking. The melody can stretch.",
  },
};

const PRESET_EN: Record<PresetId, { name: string; hint: string }> = {
  triad: { name: "Triads", hint: "Hear the progression first" },
  indie: { name: "Indie", hint: "Maj7 and m7, with V in first inversion" },
  acoustic: { name: "Acoustic", hint: "add9 and maj7, a brighter color" },
};

const PHASE_EN: Record<string, { title: string; body: string }> = {
  play: {
    title: "Play",
    body: "Swap a few progressions and loop them in time. Don’t sing yet.",
  },
  hum: {
    title: "Hum",
    body: "Keep the loop you like. Hum along. The phrase does not need to be finished.",
  },
  write: {
    title: "Keep",
    body: "Catch the melody you hummed. Change one or two chords and hear where it goes.",
  },
};

const ZH = {
  title: "和弦本",
  tagline: "十二套经典进行。先选调，再循环，然后哼。别背和弦名字，记住级数。",
  stand: "谱架",
  leave: "离开谱架",
  progressions: "十二套进行",
  mine: "我的进行",
  addProgression: "加一条",
  saveProgression: "留下",
  cancel: "取消",
  editProgression: "改",
  customMood: "自定",
  customBlurb: "自己排的。换个调，级数还是这些。",
  customHint: "点级数加进去。再点下面已加上的，就拿掉。",
  nameLabel: "名字",
  defaultMine: (n: number) => `进行 ${n}`,
  key: "调",
  guitarHint: "吉他先用 C、G、D",
  major: (name: string) => `${name} 大调`,
  ready: "准备好了",
  next: "接下来",
  pass: (n: number) => `第 ${n} 遍`,
  commonPop: "流行常用",
  loop: "这一圈",
  alternatives: "也可以换成",
  recolor: "点大卡片，上面的键盘和吉他换成这个和弦。下面列出全部色彩，圆点是默认。",
  defaultColor: "默认",
  reset: "还原色彩",
  changed: "已改",
  common: "常用",
  piano: "键盘",
  guitar: "吉他",
  keys: "键盘",
  acoustic: "木吉他",
  metronome: "节拍器",
  forever: "一直",
  times: (n: number) => `${n} 遍`,
  volume: "音量",
  tempo: "速度",
  degrees: (name: string) => `${name} 大调的级数`,
  degreesHint: "绿色的四个，是流行歌里最常出现的。点一下可以听。",
  colors: "让普通和弦更好听",
  colorsHint: "点一下，键盘和吉他就换成这个按法。",
  parts: "同一首歌",
  partsHint: "副歌是 I–V–vi–IV。主歌和桥段换一条，还是这个调。",
  part: { verse: "主歌", chorus: "副歌", bridge: "桥段", ending: "尾奏" },
  savePart: "存下这一段",
  playSong: "一起播放",
  backToLoop: "回到这一圈",
  song: "整首歌",
  songEmpty: "把这一圈排好，存成一段。存好几段之后，可以一起播。",
  remove: "去掉",
  earlier: "往前",
  later: "往后",
  resetLoop: "还原这一圈",
  preview: "试听这个色彩",
  playAria: "播放这一套",
  stopAria: "停止",
  play: "播",
  stop: "停",
  playStand: "播放",
  prev: "上一套",
  nextSet: "下一套",
  preparing: "准备",
  spaceHint: "一小节四个拍。空格播放，左右键换一套。",
  sameColors: "这套进行自带七和弦，三种颜色是同一种听法。点和弦，还能再换。",
  noShape: "这个色彩没有收录好按的吉他指法。听键盘，或者点一下和弦，换回三和弦。",
  noAudio: "这台浏览器没有放出声音。和弦还能看，也能换调。",
  done: (n: number) => `${n} 遍弹完了。想再哼，就再按播放。`,
  footer: "情绪不是定死的。同一套和弦，换个速度，再换一句旋律，歌就不一样了。找到想留的句子之后，再拿去录音、编曲。",
  bassLeft: "低音在左",
  openShape: "空弦",
  pattern: { hold: "长音", pulse: "每拍", arp: "分解", strum: "扫弦" } as Record<PatternId, string>,
  patternHint: {
    hold: "四个拍只响一次，和弦一直延着。",
    pulse: "每个拍都重弹一次这个和弦。",
    arp: "每个拍只弹和弦里的一个音。",
    strum: "一小节扫六下，比节拍器密。",
  } as Record<PatternId, string>,
  timerTitle: "十五分钟写歌",
  timerOf: (minutes: number) => `${minutes} / 15 分`,
  timerIntro: "前五分钟换着弹，中间五分钟哼，最后五分钟把旋律留下来。速度先定住，每个和弦弹一小节。",
  timerDoneTitle: "这一轮结束了",
  timerDoneBody: "如果有一句还在脑子里，再循环那一套，把它弹稳。",
  timerAgain: "再来十五分钟",
  timerPause: "暂停",
  timerContinue: "继续",
  timerStart: "开始这一轮",
  timerSkip: "下一段",
  timerReset: "重来",
  practiceOver: "练习结束",
};

const EN = {
  title: "Chord Book",
  tagline: "Twelve classic progressions. Pick a key, loop it, then hum. Learn the degrees, not the chord names.",
  stand: "Stand",
  leave: "Leave stand",
  progressions: "Twelve progressions",
  mine: "Mine",
  addProgression: "Add one",
  saveProgression: "Keep",
  cancel: "Cancel",
  editProgression: "Edit",
  customMood: "yours",
  customBlurb: "Yours. Change key and the degrees stay.",
  customHint: "Tap a degree to add it. Tap one you added to remove it.",
  nameLabel: "Name",
  defaultMine: (n: number) => `Loop ${n}`,
  key: "Key",
  guitarHint: "On guitar, start with C, G, D",
  major: (name: string) => `${name} major`,
  ready: "ready",
  next: "next",
  pass: (n: number) => `pass ${n}`,
  commonPop: "common in pop",
  loop: "This loop",
  alternatives: "Or try",
  recolor: "Tap the card to see it above. Every color is listed under it. The dot is the default.",
  defaultColor: "default",
  reset: "Reset colors",
  changed: "edited",
  common: "common",
  piano: "Keys",
  guitar: "Guitar",
  keys: "Keys",
  acoustic: "Acoustic",
  metronome: "Click",
  forever: "Loop",
  times: (n: number) => `${n}×`,
  volume: "Volume",
  tempo: "Tempo",
  degrees: (name: string) => `Degrees in ${name} major`,
  degreesHint: "The green four show up most in pop songs. Tap one to hear it.",
  colors: "Brighter colors",
  colorsHint: "Tap one. The keyboard and guitar switch to that shape.",
  parts: "Same song",
  partsHint: "The chorus is I–V–vi–IV. Verse and bridge use a related loop in the same key.",
  part: { verse: "Verse", chorus: "Chorus", bridge: "Bridge", ending: "Ending" },
  savePart: "Save this part",
  playSong: "Play the song",
  backToLoop: "Back to this loop",
  song: "The song",
  songEmpty: "Arrange this loop, then save it as a part. Save a few parts and play them together.",
  remove: "Remove",
  earlier: "Earlier",
  later: "Later",
  resetLoop: "Reset this loop",
  preview: "Trying this color",
  playAria: "Play this progression",
  stopAria: "Stop",
  play: "Play",
  stop: "Stop",
  playStand: "Play",
  prev: "Previous",
  nextSet: "Next",
  preparing: "Ready",
  spaceHint: "Four beats to a bar. Space plays. Arrow keys change the progression.",
  sameColors: "This progression is already extended, so the three colors sound the same. Tap a chord to go further.",
  noShape: "No easy guitar shape for this color. Listen on the keyboard, or tap back to a triad.",
  noAudio: "This browser did not play sound. You can still read the chords and change key.",
  done: (n: number) => `${n} loops finished. Press play to hum it again.`,
  footer: "Mood is not fixed. The same chords, a different tempo, and a different melody make a different song. Once a line sticks, take it to a recording.",
  bassLeft: "bass on the left",
  openShape: "open",
  pattern: { hold: "Hold", pulse: "Beats", arp: "Arp", strum: "Strum" } as Record<PatternId, string>,
  patternHint: {
    hold: "One attack for all four clicks. The chord just rings.",
    pulse: "The chord attacks again on every click.",
    arp: "Each click plays a single note from the chord.",
    strum: "Six strums in the bar, denser than the click.",
  } as Record<PatternId, string>,
  timerTitle: "Fifteen minutes",
  timerOf: (minutes: number) => `${minutes} / 15 min`,
  timerIntro: "Five minutes to swap progressions, five to hum, five to keep a melody. Set the tempo and give each chord one bar.",
  timerDoneTitle: "This round is done",
  timerDoneBody: "If a line is still in your head, loop that progression until it sits.",
  timerAgain: "Another fifteen",
  timerPause: "Pause",
  timerContinue: "Continue",
  timerStart: "Start this round",
  timerSkip: "Next part",
  timerReset: "Reset",
  practiceOver: "Practice over",
};

export type Copy = typeof ZH;

export function copyOf(lang: Lang): Copy {
  return lang === "en" ? EN : ZH;
}

export function textProgression(lang: Lang, item: Pick<Progression, "id" | "name" | "mood" | "blurb">) {
  if (lang === "zh") return { name: item.name, mood: item.mood, blurb: item.blurb };
  return PROGRESSION_EN[item.id] ?? { name: item.name, mood: item.mood, blurb: item.blurb };
}

export function textPreset(
  lang: Lang,
  item: { id: PresetId; name: string; hint: string },
) {
  if (lang === "zh") return { name: item.name, hint: item.hint };
  return PRESET_EN[item.id];
}

export function textFeel(lang: Lang, degree: Degree, zh: string) {
  return lang === "zh" ? zh : FEEL_EN[degree];
}

export function textPhase(lang: Lang, phase: { id: string; title: string; body: string }) {
  if (lang === "zh") return { title: phase.title, body: phase.body };
  return PHASE_EN[phase.id] ?? { title: phase.title, body: phase.body };
}

export function shapeCaption(label: string, lang: Lang) {
  if (lang === "zh") return label;
  if (label === "空弦") return "open";
  const barre = /^第 (\d+) 品横按$/.exec(label);
  if (barre) return `barre ${barre[1]}`;
  const fret = /^第 (\d+) 品$/.exec(label);
  if (fret) return `fret ${fret[1]}`;
  return label;
}

export function fretMarker(fret: number, lang: Lang) {
  return lang === "zh" ? `${fret}品` : String(fret);
}
