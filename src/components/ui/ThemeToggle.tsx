"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

export function ThemeToggle() {
  const transitionTimer = useRef<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const theme = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("portfolio-theme-change", onChange);
      return () => window.removeEventListener("portfolio-theme-change", onChange);
    },
    () => window.localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light",
    () => "light"
  ) as Theme;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => () => {
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current);
    }
  }, []);

  const toggleTheme = () => {
    if (isTransitioning) return;

    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    const rect = document.querySelector<HTMLButtonElement>(".theme-toggle")?.getBoundingClientRect();
    const root = document.documentElement;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.localStorage.setItem("portfolio-theme", nextTheme);
      window.dispatchEvent(new Event("portfolio-theme-change"));
      return;
    }

    if (rect) {
      root.style.setProperty("--theme-x", `${rect.left + rect.width / 2}px`);
      root.style.setProperty("--theme-y", `${rect.top + rect.height / 2}px`);
    }

    setIsTransitioning(true);
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current);
    }

    const applyTheme = () => {
      window.localStorage.setItem("portfolio-theme", nextTheme);
      window.dispatchEvent(new Event("portfolio-theme-change"));
    };

    const transitionDocument = document as ViewTransitionDocument;
    const viewTransition = transitionDocument.startViewTransition?.(applyTheme);

    if (viewTransition) {
      viewTransition.finished.finally(() => setIsTransitioning(false));
    } else {
      root.dataset.themeChanging = "true";
      applyTheme();
      transitionTimer.current = window.setTimeout(() => {
        delete root.dataset.themeChanging;
        setIsTransitioning(false);
      }, 560);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={isTransitioning}
      data-transitioning={isTransitioning ? "true" : undefined}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      className="theme-toggle inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0B0C0D] transition-colors hover:text-[var(--accent)]"
    >
      <span key={theme} className="theme-toggle__icon" aria-hidden="true">
        {theme === "dark" ? <Sun size={16} weight="bold" /> : <Moon size={16} weight="bold" />}
      </span>
    </button>
  );
}
