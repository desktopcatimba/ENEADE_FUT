"use client";

import { useEffect } from "react";

export function ThemeInitializer() {
  useEffect(() => {
    const storedTheme = localStorage.getItem("eneade-theme");
    document.documentElement.classList.toggle("dark", storedTheme === "dark");
  }, []);

  return null;
}
