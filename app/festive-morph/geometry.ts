/*
 * Geometry for the festive icons. Everything is drawn on a 14-unit grid with a 1.5 stroke and
 * round caps and joins.
 *
 * Shapes are parsed once into segments, then rebuilt every frame through a point map. That is how
 * the solid parts (a lid, a bell) turn as solid parts: every point rotates about one pivot, so
 * nothing shrinks or shears on the way the way a straight point-to-point morph would.
 */

export type Point = readonly [number, number];
export type PointMap = (x: number, y: number) => Point;
type Segment = { cmd: string; pts: number[] };
export type Shape = Segment[];

const NUM = /-?\d*\.?\d+/g;

/** "M 1 2 C 3 4 5 6 7 8" → segments. Only absolute M, L, C and Q are used here. */
export function shape(d: string): Shape {
  return d
    .trim()
    .split(/(?=[MLCQ])/)
    .map((part) => ({ cmd: part[0], pts: (part.slice(1).match(NUM) ?? []).map(Number) }));
}

const n = (value: number) => Math.round(value * 1000) / 1000;

export function draw(segments: Shape, map?: PointMap): string {
  let d = "";
  for (const { cmd, pts } of segments) {
    d += cmd;
    for (let i = 0; i < pts.length; i += 2) {
      const [x, y] = map ? map(pts[i], pts[i + 1]) : [pts[i], pts[i + 1]];
      d += ` ${n(x)} ${n(y)}`;
    }
    d += " ";
  }
  return d.trimEnd();
}

/** Turn by `deg` about (px, py), then shift by (dx, dy). Positive is clockwise on screen. */
export function turn(deg: number, px: number, py: number, dx = 0, dy = 0): PointMap {
  const a = (deg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return (x, y) => [px + (x - px) * cos - (y - py) * sin + dx, py + (x - px) * sin + (y - py) * cos + dy];
}

export const then =
  (first: PointMap, second: PointMap): PointMap =>
  (x, y) => {
    const [x1, y1] = first(x, y);
    return second(x1, y1);
  };

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** A five-point star about (cx, cy), with its first point straight up before `deg` turns it. */
export function star(cx: number, cy: number, outer: number, inner: number, deg = 0): string {
  let d = "";
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + (deg * Math.PI) / 180;
    const r = i % 2 ? inner : outer;
    d += `${i ? " L" : "M"} ${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  }
  return d;
}

/**
 * A flame standing on (7, base): a teardrop `height` tall, its tip leaning `lean` units to one side.
 * The width follows the height, so it grows and shrinks as one shape.
 */
export function flame(base: number, height: number, lean = 0): string {
  const w = height * 0.41;
  const top = base - height;
  const tip = 7 + lean;
  const p = (x: number, y: number) => `${n(x)} ${n(y)}`;
  return (
    `M ${p(tip, top)} ` +
    `C ${p(tip + w * 0.62, top + height * 0.32)} ${p(7 + w, top + height * 0.5)} ${p(7 + w, base - w)} ` +
    `C ${p(7 + w, base - w * 0.45)} ${p(7 + w * 0.55, base)} ${p(7, base)} ` +
    `C ${p(7 - w * 0.55, base)} ${p(7 - w, base - w * 0.45)} ${p(7 - w, base - w)} ` +
    `C ${p(7 - w, top + height * 0.5)} ${p(tip - w * 0.62, top + height * 0.32)} ${p(tip, top)}`
  );
}
