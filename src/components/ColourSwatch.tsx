import { HOLD_COLOURS } from "@/lib/types";

export function ColourSwatch({ colour, hex, size = 18 }: { colour: string; hex?: string | null; size?: number }) {
  const fallback = HOLD_COLOURS.find((c) => c.name.toLowerCase() === colour.toLowerCase())?.hex ?? "#6b7280";
  const fill = hex || fallback;
  return (
    <span
      aria-label={colour}
      className="inline-block rounded-full border border-edge align-middle"
      style={{ width: size, height: size, background: fill }}
    />
  );
}
