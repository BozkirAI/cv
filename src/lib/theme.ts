import { useCallback, useEffect, useState } from "react";
import type { ThemePresetId } from "../types/cv";

export type ResolvedTheme = "light" | "dark";

export interface ThemeMeta {
  id: ThemePresetId;
  name: string;
  mode: ResolvedTheme;
  themeColor: string;
  swatches: [string, string, string];
}

export const THEME_PRESETS: ThemeMeta[] = [
  {
    id: "bw-light",
    name: "Beyaz / Siyah",
    mode: "light",
    themeColor: "#ffffff",
    swatches: ["#ffffff", "#f5f5f5", "#000000"],
  },
  {
    id: "bw-dark",
    name: "Siyah / Beyaz",
    mode: "dark",
    themeColor: "#000000",
    swatches: ["#000000", "#141414", "#ffffff"],
  },
  {
    id: "paper",
    name: "Sıcak Kâğıt",
    mode: "light",
    themeColor: "#f7f4ec",
    swatches: ["#f7f4ec", "#ede8dc", "#171411"],
  },
  {
    id: "midnight",
    name: "Gece Mürekkebi",
    mode: "dark",
    themeColor: "#0b0f17",
    swatches: ["#0b0f17", "#141b29", "#e8f0fc"],
  },
  {
    id: "terminal",
    name: "Bilişim Atölyesi",
    mode: "dark",
    themeColor: "#070c09",
    swatches: ["#070c09", "#101a14", "#6ee7a8"],
  },
  {
    id: "slate",
    name: "Grafit Stüdyo",
    mode: "light",
    themeColor: "#f2f5f8",
    swatches: ["#f2f5f8", "#e6ecf2", "#131c26"],
  },
  {
    id: "amber",
    name: "Gece Kehribarı",
    mode: "dark",
    themeColor: "#14100c",
    swatches: ["#14100c", "#1e1812", "#f0b865"],
  },
];

const PRESET_KEY = "bozkiredu-theme-preset";

function getSystemMode(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getThemeMeta(id: ThemePresetId): ThemeMeta {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}

export function getInitialThemePreset(): ThemePresetId {
  try {
    const saved = localStorage.getItem(PRESET_KEY) as ThemePresetId | null;
    if (saved && THEME_PRESETS.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage failures
  }
  return getSystemMode() === "dark" ? "bw-dark" : "bw-light";
}

function applyPresetDom(preset: ThemePresetId) {
  const meta = getThemeMeta(preset);
  const root = document.documentElement;
  root.dataset.theme = meta.mode;
  root.dataset.preset = meta.id;

  const cs = document.querySelector('meta[name="color-scheme"]');
  if (cs) cs.setAttribute("content", meta.mode);

  const tc = document.getElementById("theme-color-override") as HTMLMetaElement | null;
  if (tc) tc.content = meta.themeColor;
}

export function useTheme(animationsEnabled: boolean) {
  const [preset, setPresetState] = useState<ThemePresetId>(getInitialThemePreset);
  const meta = getThemeMeta(preset);

  useEffect(() => {
    applyPresetDom(preset);
  }, [preset]);

  const setPreset = useCallback(
    (next: ThemePresetId, origin?: { x: number; y: number }) => {
      if (next === preset) return;
      try {
        localStorage.setItem(PRESET_KEY, next);
      } catch {
        // ignore
      }

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const startVT = (document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      }).startViewTransition;

      if (
        animationsEnabled &&
        !prefersReduced &&
        origin &&
        typeof startVT === "function"
      ) {
        const endRadius = Math.hypot(
          Math.max(origin.x, window.innerWidth - origin.x),
          Math.max(origin.y, window.innerHeight - origin.y)
        );

        const transition = startVT.call(document, () => {
          applyPresetDom(next);
          setPresetState(next);
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${origin.x}px ${origin.y}px)`,
                  `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
                ],
              },
              {
                duration: 460,
                easing: "cubic-bezier(0.23, 1, 0.32, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {
            // fallback already applied
          });
        return;
      }

      // Suppress simultaneous CSS color transition smear when View Transitions unavailable
      document.documentElement.setAttribute("data-theme-switching", "true");
      applyPresetDom(next);
      setPresetState(next);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.documentElement.removeAttribute("data-theme-switching");
        });
      });
    },
    [animationsEnabled, preset]
  );

  const toggleLightDark = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemePresetId = meta.mode === "dark" ? "bw-light" : "bw-dark";
      setPreset(next, origin);
    },
    [meta.mode, setPreset]
  );

  return {
    preset,
    resolvedTheme: meta.mode,
    setPreset,
    toggleLightDark,
  };
}
