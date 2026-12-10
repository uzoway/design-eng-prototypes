"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { MotionConfig } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { Tabs, TabsItem } from "@/components/ui/tabs";
import { useFollowSystemTheme, useTheme } from "../components/theme-provider";

type Theme = "light" | "dark";

/* The page background in each theme, for the browser's own chrome. */
const CHROME: Record<Theme, string> = { light: "#fdfdfc", dark: "#0b0b0b" };

/*
 * Light or dark for this visit. The page opens in the system theme and a choice here is
 * not stored.
 *
 * The switch is one crossfade of the whole page (a view transition), so every color
 * changes together. Per-element color transitions can't do that: nested text inherits a
 * color that is itself still moving, so it lags behind its parent, and the names' generated
 * halves don't take transitions at all.
 *
 * The toggle crosses over with everything else: it remounts in its final state (keyed on
 * the theme), so its pill fades from one tab to the other inside the crossfade. A sliding
 * pill would be drawn twice, once fading out where it was and once moving. Both labels
 * always show, so nothing in the toggle moves and only the pill crosses over.
 */
export function ThemeToggle() {
  useFollowSystemTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, isReady } = useTheme() as {
    theme: Theme | null;
    setTheme: (t: Theme, o?: { transition?: boolean }) => void;
    isReady: boolean;
  };

  useEffect(() => {
    if (!theme) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", CHROME[theme]));
  }, [theme]);

  const choose = (next: Theme) => {
    if (next === theme) return;
    // A keyboard choice keeps focus on the toggle across the remount.
    const hadFocus = rootRef.current?.contains(document.activeElement);
    const apply = () => {
      flushSync(() => setTheme(next, { transition: false }));
      if (hadFocus) rootRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    };
    if (!document.startViewTransition) return apply();
    // Scopes the crossfade's CSS to this switch.
    document.documentElement.setAttribute("data-mtp-theme-switch", "");
    document
      .startViewTransition(apply)
      .finished.finally(() => document.documentElement.removeAttribute("data-mtp-theme-switch"));
  };

  /* Radix moves focus to a tab from script on mousedown, which every browser counts as
     :focus-visible, so a click drew the keyboard ring. Selecting here, and stopping that
     handler, leaves the ring to the keyboard. */
  const pick = (event: MouseEvent, next: Theme) => {
    if (event.button !== 0 || event.ctrlKey) return;
    event.preventDefault();
    choose(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="mtp-theme" data-ready={isReady || undefined}>
        <Tabs
          key={theme ?? "pending"}
          size="compact"
          aria-label="Theme"
          selectedIndex={theme === "dark" ? 1 : 0}
          onSelect={(i) => choose(i === 1 ? "dark" : "light")}
        >
          <TabsItem index={0} icon={Sun} label="Light" onMouseDown={(e) => pick(e, "light")} />
          <TabsItem index={1} icon={Moon} label="Dark" onMouseDown={(e) => pick(e, "dark")} />
        </Tabs>
      </div>
    </MotionConfig>
  );
}
