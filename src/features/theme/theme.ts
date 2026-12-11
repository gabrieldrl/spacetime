import { Monitor, Moon, Sun } from "lucide-react";
import { STORAGE_PREFIX } from "@/engine/persistence";

/** Light or dark, or whichever the system is set to. */
export type Theme = "system" | "light" | "dark";

/** The key the theme is saved under, for `usePersistentState`. */
export const THEME_KEY = "theme";

/** Each theme, in the order the toolbar button steps through them. */
export const THEMES: { value: Theme; icon: typeof Sun; switchTo: string }[] = [
  { value: "system", icon: Monitor, switchTo: "Match system theme" },
  { value: "light", icon: Sun, switchTo: "Use light theme" },
  { value: "dark", icon: Moon, switchTo: "Use dark theme" },
];

/**
 * Sets the saved theme on <html> as the page is parsed, before anything is
 * painted, so a saved Light or Dark doesn't flash the system's theme first.
 * Matching the system needs no attribute: the CSS follows the system then.
 */
export const THEME_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_PREFIX + THEME_KEY,
)}));if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
