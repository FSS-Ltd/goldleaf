import type { CSSProperties } from "react";
import { requiredFormCount } from "./logic";

/** The green band and gold rule of the paper forms, for one child's pack. `from` is where the line grows from. */
export function PackHeader({
  name, returned, from = returned, as: Heading = "h2",
}: {
  name: string;
  returned: number;
  from?: number;
  as?: "h1" | "h2";
}) {
  const width = (count: number) => `${(count / requiredFormCount) * 100}%`;
  return (
    <div className="border-b-4 border-[#c9971c] bg-[#06451d] px-4 py-3 text-white">
      <Heading className="!text-[1.75rem] [overflow-wrap:anywhere]">{name}</Heading>
      <p className="text-sm">{returned} of {requiredFormCount} returned</p>
      <div aria-hidden="true" className="mt-2 h-1 rounded-full bg-white/25">
        <div
          style={{ "--from": width(from), "--to": width(returned) } as CSSProperties}
          className="h-1 w-(--to) rounded-full bg-[#ecd081] motion-safe:transition-[width] motion-safe:duration-700 starting:w-(--from)"
        />
      </div>
    </div>
  );
}
