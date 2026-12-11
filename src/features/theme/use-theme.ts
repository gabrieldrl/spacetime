import { useEffect } from "react";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { THEME_KEY, THEMES, type Theme } from "./theme";

/**
 * Makes a change with every transition off, so a theme switch is instant
 * rather than every colour easing at once. The new colours are applied while
 * transitions are off, and they come back after the next frame.
 */
function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.append("*,*::before,*::after{transition:none !important}");
  document.head.append(style);
  change();
  void document.body.offsetHeight; // applies the new styles now, while transitions are off
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

/**
 * The theme, saved in this browser, matching the system until another is
 * chosen. It sets `data-theme` on <html> for Light and Dark, which the CSS
 * reads; with no attribute the CSS follows the system.
 */
export function useTheme() {
  const [theme, setTheme] = usePersistentState<Theme>(THEME_KEY, "system");

  useEffect(() => {
    const root = document.documentElement;
    withoutTransitions(() => {
      if (theme === "system") root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", theme);
    });
  }, [theme]);

  // Following the system, its own switch is instant too.
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => withoutTransitions(() => {});
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const index = Math.max(0, THEMES.findIndex((t) => t.value === theme));
  return {
    theme: THEMES[index],
    next: THEMES[(index + 1) % THEMES.length],
    cycle: () => setTheme(THEMES[(index + 1) % THEMES.length].value),
  };
}
