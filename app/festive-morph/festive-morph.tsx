"use client";

import { useState, type ComponentType, type CSSProperties } from "react";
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

export function FestiveMorph() {
  const reduced = useReducedMotion() ?? false;
  const [on, setOn] = useState(() => ITEMS.map(() => false));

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
