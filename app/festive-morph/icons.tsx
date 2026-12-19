"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from "motion/react";
import { clamp, draw, flame, mix, shape, star, then, turn } from "./geometry";

/*
 * Four icons, each with two states and its own choreography.
 *
 * Every moving part is a motion value on a spring, and the drawing is rebuilt from those values on
 * each frame. Springs keep their speed when the target changes, so a second click mid-flight turns
 * the motion around from where it is instead of restarting it. Parts that leave use a spring with
 * no bounce rather than a timed ease, for the same reason. The one timed move is the lid's hop.
 */

export type IconProps = { on: boolean; reduced: boolean };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/* The way down for a part that was thrown up: slow off the top, fast into the landing. */
const FALL = [0.55, 0, 0.85, 0.36] as const;

type Controls = AnimationPlaybackControls;

/**
 * Runs `play` whenever `on` changes after the first render. With reduced motion the parts jump to
 * where they belong instead: the state still changes, but nothing travels.
 */
function useChoreography(
  on: boolean,
  reduced: boolean,
  play: (on: boolean) => Controls[],
  rest: (on: boolean) => void,
) {
  const mounted = useRef(false);
  const run = useEffectEvent((next: boolean) => {
    if (reduced) {
      rest(next);
      return [];
    }
    return play(next);
  });

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const controls = run(on);
    return () => controls.forEach((control) => control.stop());
  }, [on]);
}

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg className="fm-glyph" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

const r = (value: number) => Math.round(value * 1000) / 1000;
const line = (x1: number, y1: number, x2: number, y2: number) => `M ${r(x1)} ${r(y1)} L ${r(x2)} ${r(y2)}`;

/* ---------------------------------------------------------------- Gift */

const BOX = "M 3.1 7.6 L 3.1 10.6 Q 3.1 11.7 4.2 11.7 L 9.8 11.7 Q 10.9 11.7 10.9 10.6 L 10.9 7.6";
const LOOP_LEFT = shape("M 7 6.1 C 5.3 6.1 3.9 5.2 3.9 4 C 3.9 2.8 5.3 2.4 6.1 3.3 C 6.8 4.1 7 5.1 7 6.1");
const LOOP_RIGHT = shape("M 7 6.1 C 8.7 6.1 10.1 5.2 10.1 4 C 10.1 2.8 8.7 2.4 7.9 3.3 C 7.2 4.1 7 5.1 7 6.1");
const LID = shape("M 2.2 6.2 L 11.8 6.2");
const LID_TILT = -16; // degrees, about the middle of the lid
const BOW_TRAIL = 15; // degrees the bow hangs back per unit it is behind the lid

/**
 * The lid pops off and lands askew with the bow still on it; the ribbon down the front unwraps.
 * The bow is on a looser spring than the lid, so it trails the lid up and wobbles after it lands.
 */
export function Gift({ on, reduced }: IconProps) {
  const lid = useMotionValue(on ? 1 : 0);
  const bow = useMotionValue(on ? 1 : 0);
  const hop = useMotionValue(0);
  const band = useMotionValue(on ? 0 : 1);

  useChoreography(
    on,
    reduced,
    (open) =>
      open
        ? [
            animate(band, 0, { type: "spring", duration: 0.3, bounce: 0 }),
            animate(lid, 1, { type: "spring", duration: 0.55, bounce: 0.38 }),
            animate(bow, 1, { type: "spring", duration: 0.75, bounce: 0.55, delay: 0.03 }),
            animate(hop, [null, -1.25, 0], { duration: 0.4, times: [0, 0.42, 1], ease: [EASE_OUT, FALL] }),
          ]
        : [
            animate(lid, 0, { type: "spring", duration: 0.42, bounce: 0.18 }),
            animate(bow, 0, { type: "spring", duration: 0.6, bounce: 0.42, delay: 0.02 }),
            animate(hop, [null, -0.55, 0], { duration: 0.3, times: [0, 0.4, 1], ease: [EASE_OUT, FALL] }),
            animate(band, 1, { type: "spring", duration: 0.32, bounce: 0, delay: 0.12 }),
          ],
    (open) => {
      lid.set(open ? 1 : 0);
      bow.set(open ? 1 : 0);
      hop.set(0);
      band.set(open ? 0 : 1);
    },
  );

  const place = (l: number, h: number) => turn(LID_TILT * l, 7, 6.2, 0.35 * l, 0.175 * l + h);
  const lidPath = useTransform([lid, hop], ([l, h]: number[]) => draw(LID, place(l, h)));
  const loop = (segments: typeof LOOP_LEFT) => ([l, b, h]: number[]) =>
    draw(segments, then(turn(BOW_TRAIL * (l - b), 7, 6.1), place(l, h)));
  const left = useTransform([lid, bow, hop], loop(LOOP_LEFT));
  const right = useTransform([lid, bow, hop], loop(LOOP_RIGHT));
  const bandPath = useTransform(band, (v) => line(7, mix(11.7, 6.2, v), 7, 11.7));
  const bandOpacity = useTransform(band, (v) => clamp(v * 2.2));

  return (
    <Glyph>
      <path d={BOX} />
      <motion.path d={bandPath} style={{ opacity: bandOpacity }} />
      <motion.path d={left} />
      <motion.path d={right} />
      <motion.path d={lidPath} />
    </Glyph>
  );
}

/* ---------------------------------------------------------------- Bell */

const DOME = shape(
  "M 3.6 9.7 C 4.5 8.9 4.6 7.9 4.6 6.3 C 4.6 4.4 5.5 3.1 7 3.1 C 8.5 3.1 9.4 4.4 9.4 6.3 C 9.4 7.9 9.5 8.9 10.4 9.7",
);
const RIM = shape("M 3.1 9.7 L 10.9 9.7");
const CLAPPER = shape("M 6.3 11.7 L 7.7 11.7");
const HANG: [number, number] = [7, 3.1]; // what the bell swings from
const BELL_TILT = -14;
const CLAPPER_TILT = -8.7; // it hangs back from the bell, against the trailing wall
const CLAPPER_ROOM = 6.5; // degrees either way before it meets the wall
/* Each mark: its centre, half its length as a vector, and the direction away from the bell. */
const MARKS = [
  { c: [2.75, 3.05], h: [-0.45, 0.75], out: [-0.82, -0.57] },
  { c: [12, 4], h: [0.4, 0.8], out: [0.93, -0.37] },
] as const;

function mark({ c, h, out }: (typeof MARKS)[number], v: number) {
  const back = 0.9 * (1 - v);
  const reach = mix(0.3, 1, v);
  const x = c[0] - out[0] * back;
  const y = c[1] - out[1] * back;
  return line(x - h[0] * reach, y - h[1] * reach, x + h[0] * reach, y + h[1] * reach);
}

/**
 * The bell swings out on a loose spring, so it rocks a few times before it rests. The clapper is
 * on a looser one and can only move as far as the walls let it. The marks come out as it strikes.
 */
export function Bell({ on, reduced }: IconProps) {
  const swing = useMotionValue(on ? BELL_TILT : 0);
  const clap = useMotionValue(on ? CLAPPER_TILT : 0);
  const first = useMotionValue(on ? 1 : 0);
  const second = useMotionValue(on ? 1 : 0);

  useChoreography(
    on,
    reduced,
    (ring) =>
      ring
        ? [
            animate(swing, BELL_TILT, { type: "spring", duration: 0.85, bounce: 0.62 }),
            animate(clap, CLAPPER_TILT, { type: "spring", duration: 1, bounce: 0.7, delay: 0.04 }),
            animate(first, 1, { type: "spring", duration: 0.35, bounce: 0.3, delay: 0.1 }),
            animate(second, 1, { type: "spring", duration: 0.35, bounce: 0.3, delay: 0.17 }),
          ]
        : [
            animate(first, 0, { type: "spring", duration: 0.2, bounce: 0 }),
            animate(second, 0, { type: "spring", duration: 0.2, bounce: 0, delay: 0.03 }),
            animate(swing, 0, { type: "spring", duration: 0.65, bounce: 0.45 }),
            animate(clap, 0, { type: "spring", duration: 0.8, bounce: 0.58, delay: 0.03 }),
          ],
    (ring) => {
      swing.set(ring ? BELL_TILT : 0);
      clap.set(ring ? CLAPPER_TILT : 0);
      first.set(ring ? 1 : 0);
      second.set(ring ? 1 : 0);
    },
  );

  const dome = useTransform(swing, (a) => draw(DOME, turn(a, ...HANG)));
  const rim = useTransform(swing, (a) => draw(RIM, turn(a, ...HANG)));
  const clapper = useTransform([swing, clap], ([a, c]: number[]) =>
    draw(CLAPPER, turn(a + clamp(c - a, -CLAPPER_ROOM, CLAPPER_ROOM), ...HANG)),
  );
  const firstPath = useTransform(first, (v) => mark(MARKS[0], v));
  const secondPath = useTransform(second, (v) => mark(MARKS[1], v));
  const firstOpacity = useTransform(first, (v) => clamp(v * 2.5));
  const secondOpacity = useTransform(second, (v) => clamp(v * 2.5));

  return (
    <Glyph>
      <motion.path d={firstPath} style={{ opacity: firstOpacity }} />
      <motion.path d={secondPath} style={{ opacity: secondOpacity }} />
      <motion.path d={dome} />
      <motion.path d={rim} />
      <motion.path d={clapper} />
    </Glyph>
  );
}

/* -------------------------------------------------------------- Candle */

const CANDLE = "M 5.4 11.7 L 5.4 7.5 Q 5.4 6.8 6.1 6.8 L 7.9 6.8 Q 8.6 6.8 8.6 7.5 L 8.6 11.7";
const HOLDER = "M 3.5 11.7 L 10.5 11.7";
const FLAME_BASE = 4.7;
const FLAME_HEIGHT = 3.4;
const TAU = Math.PI * 2;

/**
 * The wick stands up and the flame flares past its size before settling. While it is lit the tip
 * sways a little, on two sine waves that both fit the loop so it never jumps.
 */
export function Candle({ on, reduced }: IconProps) {
  const wick = useMotionValue(on ? 1 : 0);
  const fire = useMotionValue(on ? 1 : 0);
  const sway = useMotionValue(0);

  useChoreography(
    on,
    reduced,
    (light) =>
      light
        ? [
            animate(wick, 1, { type: "spring", duration: 0.28, bounce: 0 }),
            animate(fire, 1, { type: "spring", duration: 0.5, bounce: 0.48, delay: 0.07 }),
          ]
        : [
            animate(fire, 0, { type: "spring", duration: 0.24, bounce: 0 }),
            animate(wick, 0, { type: "spring", duration: 0.5, bounce: 0.4, delay: 0.05 }),
          ],
    (light) => {
      wick.set(light ? 1 : 0);
      fire.set(light ? 1 : 0);
    },
  );

  /* The sway only runs while the candle is lit, and not at all with reduced motion. */
  useEffect(() => {
    if (!on || reduced) return;
    const loop = animate(sway, [0, 1], { duration: 5.7, ease: "linear", repeat: Infinity });
    return () => loop.stop();
  }, [on, reduced, sway]);

  const wickPath = useTransform(wick, (v) => line(7, 6.8, mix(7.5, 7, v), mix(5, 6.1, v)));
  const flamePath = useTransform([fire, sway], ([f, t]: number[]) => {
    const lit = clamp(f);
    const lean = (0.13 * Math.sin(TAU * 3 * t) + 0.05 * Math.sin(TAU * 7 * t + 1)) * lit;
    const breath = 1 + 0.025 * Math.sin(TAU * 5 * t) * lit;
    return flame(FLAME_BASE, FLAME_HEIGHT * mix(0.3, 1, f) * breath, lean);
  });
  const flameOpacity = useTransform(fire, (f) => clamp(f * 3));

  return (
    <Glyph>
      <path d={CANDLE} />
      <path d={HOLDER} />
      <motion.path d={wickPath} />
      <motion.path d={flamePath} style={{ opacity: flameOpacity }} />
    </Glyph>
  );
}

/* ---------------------------------------------------------------- Tree */

const STAR_OUTER = 1.55;
const STAR_INNER = 0.62;

/** The star drops onto the tip with a twist, and the tree dips under it before it settles. */
export function Tree({ on, reduced }: IconProps) {
  const settle = useMotionValue(on ? 1 : 0);
  const top = useMotionValue(on ? 1 : 0);

  useChoreography(
    on,
    reduced,
    (crown) =>
      crown
        ? [
            animate(top, 1, { type: "spring", duration: 0.5, bounce: 0.5 }),
            animate(settle, 1, { type: "spring", duration: 0.5, bounce: 0.4, delay: 0.06 }),
          ]
        : [
            animate(top, 0, { type: "spring", duration: 0.22, bounce: 0 }),
            animate(settle, 0, { type: "spring", duration: 0.4, bounce: 0.15, delay: 0.04 }),
          ],
    (crown) => {
      settle.set(crown ? 1 : 0);
      top.set(crown ? 1 : 0);
    },
  );

  const apex = (v: number) => mix(2.4, 4, v);
  const base = (v: number) => mix(9.7, 9.9, v);
  const tree = useTransform(settle, (v) => {
    const half = mix(3.9, 3.8, v);
    return `M 7 ${r(apex(v))} L ${r(7 + half)} ${r(base(v))} L ${r(7 - half)} ${r(base(v))} L 7 ${r(apex(v))}`;
  });
  const trunk = useTransform(settle, (v) => line(7, base(v), 7, 11.8));
  const starPath = useTransform([settle, top], ([v, s]: number[]) => {
    const size = mix(0.4, 1, s);
    return star(7, apex(v) - 1.2, STAR_OUTER * size, STAR_INNER * size, -40 * (1 - s));
  });
  const starOpacity = useTransform(top, (s) => clamp(s * 3));

  return (
    <Glyph>
      <motion.path d={tree} />
      <motion.path d={trunk} />
      <motion.path d={starPath} style={{ opacity: starOpacity }} />
    </Glyph>
  );
}
