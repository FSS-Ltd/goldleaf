import { stages } from "@/content/progression";

const ageTag: Record<number, string> = {
  0: "Age 2",
  1: "Age 3",
  2: "Age 4",
  3: "Age 4",
  4: "Confident 4 to 5",
};

/** Seed at Stage 0, then one more leaf at each stage, with a gold bloom at Stage 4. */
export function StageGlyph({ id }: { id: number }) {
  const base = 29 + id * 2.5;
  const top = base - 10 - id * 5;
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" className="stage-glyph block rounded-full bg-paper ring-2 ring-gold">
      {id === 0 ? (
        <ellipse cx="24" cy="24" rx="6" ry="8" fill="var(--color-clay)" />
      ) : (
        <g transform={`translate(24 24) scale(${1.7 - id * 0.17}) translate(-24 -24)`}>
          <path d={`M24 ${base} V${top}`} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {Array.from({ length: id }).map((_, i) => {
            const y = base - 5 - i * 6;
            const dir = i % 2 === 0 ? -1 : 1;
            return <path key={i} d={`M24 ${y} q${dir * 2} -10 ${dir * 14} -9 q${-dir * 2} 10 ${-dir * 14} 9z`} fill="var(--color-ink)" />;
          })}
          {id === 4 && <circle cx="24" cy={top - 1} r="4.5" fill="var(--color-gold)" />}
        </g>
      )}
    </svg>
  );
}

/** One length of the gold vine, from this glyph to the next. The row must be `relative`; `className` sets width and height. */
export function Vine({ className }: { className: string }) {
  return (
    <svg className={`vine pointer-events-none absolute left-0 top-0 ${className}`} viewBox="0 0 48 100" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M24 0 C 46 34, 2 66, 24 100"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function StagePath() {
  return (
    <ol className="grid gap-10">
      {stages.map((s, i) => (
        <li key={s.id} className="relative grid grid-cols-[3rem_1fr] gap-5 md:gap-8">
          {i < stages.length - 1 && <Vine className="h-[calc(100%+2.5rem)] w-12" />}
          <div className="relative z-10"><StageGlyph id={s.id} /></div>
          <div className="pt-1">
            <p className="mb-1 text-sm font-semibold text-gold-ink">{ageTag[s.id]}</p>
            <h3>{s.name}</h3>
            <p className="prose-x mt-2">{s.goal}</p>
            <p className="mt-2 text-ink-soft">Words like: <span className="font-semibold text-ink">{s.examples}</span></p>
          </div>
        </li>
      ))}
    </ol>
  );
}
