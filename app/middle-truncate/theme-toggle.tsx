"use client";

import { MotionConfig } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { Tabs, TabsItem } from "@/components/ui/tabs";
import { useTheme } from "../components/theme-provider";

/* Light or dark for the whole site, from the shared theme provider. */
export function ThemeToggle() {
  const { theme, setTheme, isReady } = useTheme() as {
    theme: "light" | "dark" | null;
    setTheme: (t: "light" | "dark") => void;
    isReady: boolean;
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className="mtp-theme" data-ready={isReady || undefined}>
        <Tabs
          size="compact"
          activeLabel
          aria-label="Theme"
          selectedIndex={theme === "dark" ? 1 : 0}
          onSelect={(i) => setTheme(i === 1 ? "dark" : "light")}
        >
          <TabsItem index={0} icon={Sun} label="Light" />
          <TabsItem index={1} icon={Moon} label="Dark" />
        </Tabs>
      </div>
    </MotionConfig>
  );
}
