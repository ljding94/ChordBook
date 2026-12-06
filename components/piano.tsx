import { cn } from "@/lib/utils";

const WHITE_PITCHES = new Set([0, 2, 4, 5, 7, 9, 11]);

/** Scientific pitch: MIDI 60 is C4. */
function octaveLabel(midi: number) {
  return `C${Math.floor(midi / 12) - 1}`;
}

export function Piano({ midis, rootPc }: { midis: number[]; rootPc: number }) {
  if (midis.length === 0) return null;
  const lowest = Math.min(...midis);
  const highest = Math.max(...midis);
  const start = lowest - (lowest % 12);
  const end = highest + ((12 - (highest % 12)) % 12);
  const keys: number[] = [];
  for (let midi = start; midi <= end; midi += 1) keys.push(midi);
  const whites = keys.filter((midi) => WHITE_PITCHES.has(midi % 12));
  const blacks = keys.filter((midi) => !WHITE_PITCHES.has(midi % 12));
  const held = new Set(midis);
  const whiteShare = 100 / whites.length;
  const blackShare = whiteShare * 0.62;

  return (
    <div className="relative h-[92px] w-full min-w-0">
      <div className="flex h-full">
        {whites.map((midi) => {
          const on = held.has(midi);
          const root = on && midi % 12 === rootPc;
          const isC = midi % 12 === 0;
          return (
            <div
              key={midi}
              className={cn(
                "relative h-full min-w-0 flex-1 border-y border-l border-[#e4d7c6] last:border-r",
                root ? "bg-[#2a211c]" : on ? "bg-[#f0c36a]" : "bg-[#fffaf3]",
              )}
            >
              {isC ? (
                <span
                  className={cn(
                    "absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[9px] leading-none tracking-tight",
                    root ? "text-[#f6f1e7]" : "text-[#8a7b6b]",
                  )}
                >
                  {octaveLabel(midi)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      {blacks.map((midi) => {
        const whiteIndex = whites.filter((white) => white < midi).length;
        const on = held.has(midi);
        const root = on && midi % 12 === rootPc;
        return (
          <div
            key={midi}
            className={cn(
              "absolute top-0 h-[54px] rounded-b-[4px]",
              root ? "bg-[#e0a03a]" : on ? "bg-[#c4842a]" : "bg-[#241c17]",
            )}
            style={{
              width: `${blackShare}%`,
              left: `${whiteIndex * whiteShare - blackShare / 2}%`,
            }}
          />
        );
      })}
    </div>
  );
}
