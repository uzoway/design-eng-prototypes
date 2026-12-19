"use client";

import { useEffect, useState, useSyncExternalStore, type ComponentType, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { Bell, Candle, Gift, Tree, type IconProps } from "./icons";

type Item = {
  name: string;
  /* What pressing the button does. With aria-pressed, a screen reader says "Open the gift, pressed". */
  action: string;
  off: string;
  on: string;
  Icon: ComponentType<IconProps>;
};

const ITEMS: Item[] = [
  { name: "Gift", action: "Open the gift", off: "Wrapped", on: "Opened", Icon: Gift },
  { name: "Bell", action: "Ring the bell", off: "Still", on: "Ringing", Icon: Bell },
  { name: "Candle", action: "Light the candle", off: "Unlit", on: "Lit", Icon: Candle },
  { name: "Tree", action: "Put the star on the tree", off: "Bare", on: "Star on top", Icon: Tree },
];

const none = () => () => {};
const useQuery = (key: string) =>
  useSyncExternalStore(
    none,
    () => new URLSearchParams(window.location.search).has(key),
    () => false,
  );

export function FestiveMorph() {
  const reduced = useReducedMotion() ?? false;
  const reel = useQuery("reel");
  const [on, setOn] = useState(() => ITEMS.map(() => false));

  if (reel) return <Reel reduced={reduced} />;

  return (
    <ul className="fm-row">
      {ITEMS.map(({ name, action, off, on: onLabel, Icon }, i) => (
        <li key={name} className="fm-item" style={{ "--i": i } as CSSProperties}>
          <button
            type="button"
            className="fm-button"
            aria-label={action}
            aria-pressed={on[i]}
            onClick={() => setOn((prev) => prev.map((value, at) => (at === i ? !value : value)))}
          >
            <Icon on={on[i]} reduced={reduced} />
          </button>
          {/* Both labels share one cell and swap with a short blur. The button already says the state. */}
          <span className="fm-label" aria-hidden="true" data-on={on[i]}>
            <span>{off}</span>
            <span>{onLabel}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/*
 * ?reel: the four icons on their own, changing in a left-to-right wave and back, for recording.
 * Every icon is back at rest after two waves. ?reel&hold waits for window.__startReel(), so a
 * recording can line the first wave up with its marks.
 */
const REEL_LEAD = 600;
const REEL_STAGGER = 420;
const REEL_WAVE = REEL_STAGGER * (ITEMS.length - 1) + 1100 + 1200;

declare global {
  interface Window {
    __startReel?: () => void;
  }
}

function Reel({ reduced }: { reduced: boolean }) {
  const [steps, setSteps] = useState(() => ITEMS.map(() => 0));

  useEffect(() => {
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const elapsed = now - start;
      setSteps((prev) => {
        const next = prev.map((_, i) =>
          Math.max(0, Math.floor((elapsed - REEL_LEAD - i * REEL_STAGGER) / REEL_WAVE) + 1),
        );
        return next.every((value, i) => value === prev[i]) ? prev : next;
      });
      frame = requestAnimationFrame(tick);
    };
    const begin = () => {
      frame = requestAnimationFrame(tick);
    };
    if (new URLSearchParams(window.location.search).has("hold")) window.__startReel = begin;
    else begin();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <ul className="fm-reel" aria-label="Four festive icons changing one after another">
      {ITEMS.map(({ name, Icon }, i) => (
        <li key={name}>
          <Icon on={steps[i] % 2 === 1} reduced={reduced} />
        </li>
      ))}
    </ul>
  );
}
