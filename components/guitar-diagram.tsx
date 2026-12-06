import { copyOf, fretMarker, shapeCaption, type Lang } from "@/lib/i18n";
import type { GuitarShape } from "@/lib/theory";

export function GuitarDiagram({ shape, lang }: { shape: GuitarShape | null; lang: Lang }) {
  const copy = copyOf(lang);
  if (!shape) {
    return <p className="max-w-[14rem] text-sm leading-6 text-[#6d6256]">{copy.noShape}</p>;
  }

  const positives = shape.frets.filter((fret) => fret > 0);
  const min = positives.length ? Math.min(...positives) : 0;
  const max = positives.length ? Math.max(...positives) : 0;
  const base = max <= 4 ? 0 : min - 1;
  const marker = base === 0 ? null : fretMarker(base + 1, lang);
  const left = 28;
  const top = 28;
  const stringGap = 16;
  const fretGap = 26;

  return (
    <figure className="w-[148px]">
        <svg viewBox="0 0 132 160" className="h-auto w-full" role="img" aria-label={shapeCaption(shape.label, lang)}>
        {shape.frets.map((fret, string) => {
          const x = left + string * stringGap;
          if (fret < 0) {
            return (
              <text key={string} x={x} y={14} textAnchor="middle" fontSize="12" fill="#6d6256">
                ×
              </text>
            );
          }
          if (fret === 0) {
            return (
              <circle
                key={string}
                cx={x}
                cy={11}
                r={4}
                fill="none"
                stroke="#2a211c"
                strokeWidth="1.4"
              />
            );
          }
          return null;
        })}
        {Array.from({ length: 6 }, (_, string) => (
          <line
            key={string}
            x1={left + string * stringGap}
            y1={top}
            x2={left + string * stringGap}
            y2={top + 4 * fretGap}
            stroke="#2a211c"
            strokeWidth={string === 0 ? 2.2 : string === 5 ? 1 : 1.35}
          />
        ))}
        {Array.from({ length: 5 }, (_, fret) => (
          <line
            key={fret}
            x1={left}
            y1={top + fret * fretGap}
            x2={left + 5 * stringGap}
            y2={top + fret * fretGap}
            stroke="#2a211c"
            strokeWidth={fret === 0 && base === 0 ? 4 : 1.15}
          />
        ))}
        {marker ? (
          <text x={2} y={top + fretGap * 0.72} fontSize="11" fill="#6d6256">
            {marker}
          </text>
        ) : null}
        {shape.frets.map((fret, string) => {
          if (fret <= 0) return null;
          const x = left + string * stringGap;
          const y = top + (fret - base - 0.5) * fretGap;
          return <circle key={string} cx={x} cy={y} r="6" fill="#2a211c" />;
        })}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-[#6d6256]">
        {shapeCaption(shape.label, lang)} · {copy.bassLeft}
      </figcaption>
    </figure>
  );
}
