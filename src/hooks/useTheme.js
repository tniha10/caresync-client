"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "caresync-theme";

export function useTheme() {
  const [theme, setTheme] = useState("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const initial = stored === "dark" || stored === "light" ? stored : "light";
      setTheme(initial);
      document.documentElement.dataset.theme = initial;
    } catch {
      document.documentElement.dataset.theme = "light";
    }
    setReady(true);
  }, []);

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions.
      }
      document.documentElement.dataset.theme = next;
      return next;
    });
  };

  return { theme, toggleTheme, ready };
}
