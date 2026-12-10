"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

const DURATION = 220;
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

/*
 * Morphs a box's height when its content's height changes: a window resize that stacks
 * the columns, or notes that wrap as the list narrows. Without it the page below jumps
 * in one frame.
 *
 * `outer` gets the animated height and clips while it moves; `inner` holds the content
 * and is what gets measured, so the animation never measures itself. With `glide`, the
 * inner's children that jump more than a few pixels (a column dropping under another)
 * slide from where they were.
 *
 * Every change retargets from wherever the box is, so a continuous resize trails smoothly
 * instead of queueing. `hold(ms)` lets the content move on its own for a while, for a
 * change that already animates itself.
 */
export function useHeightMorph(
  outer: RefObject<HTMLElement | null>,
  inner: RefObject<HTMLElement | null>,
  { glide = false }: { glide?: boolean } = {},
) {
  const holdUntil = useRef(0);

  useEffect(() => {
    const out = outer.current;
    const box = inner.current;
    if (!out || !box) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let ready = false;
    let height = box.offsetHeight;
    let places = new Map<Element, [number, number]>();
    let heightAnim: Animation | null = null;
    const record = () => {
      places = new Map(
        [...box.children].map((c) => [c, [(c as HTMLElement).offsetLeft, (c as HTMLElement).offsetTop]]),
      );
    };
    record();
    // Fonts swapping in can change heights on load: that isn't a change to animate.
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        height = box.offsetHeight;
        record();
        ready = true;
      }),
    );

    const observer = new ResizeObserver(() => {
      const next = box.offsetHeight;
      if (!ready || reduce.matches || performance.now() < holdUntil.current) {
        heightAnim?.cancel();
        height = next;
        record();
        return;
      }

      if (next !== height) {
        // Where the box is on screen: mid-animation, its animated height; otherwise the
        // height it had (it has already laid out at the new one by now).
        const from = heightAnim?.playState === "running" ? out.getBoundingClientRect().height : height;
        heightAnim?.cancel();
        heightAnim = out.animate(
          [
            { height: `${from}px`, overflow: "clip" },
            { height: `${next}px`, overflow: "clip" },
          ],
          { duration: DURATION, easing: EASE_OUT },
        );
        height = next;
      }

      if (glide) {
        for (const child of box.children) {
          const el = child as HTMLElement;
          const was = places.get(el);
          if (!was) continue;
          // Where it is now on screen: its old place plus any slide still running.
          const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
          const seenX = was[0] + m.m41;
          const seenY = was[1] + m.m42;
          el.getAnimations().forEach((a) => a.cancel());
          const dx = seenX - el.offsetLeft;
          const dy = seenY - el.offsetTop;
          if (Math.hypot(dx, dy) < 24) continue;
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
            duration: DURATION,
            easing: EASE_OUT,
          });
        }
      }
      record();
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      heightAnim?.cancel();
    };
  }, [outer, inner, glide]);

  return useCallback((ms: number) => {
    holdUntil.current = performance.now() + ms;
  }, []);
}
