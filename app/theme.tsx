"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../components/ui/tooltip";

export default function Theme({ label }: { label: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    // Next's generated 404 can hydrate without running the inline head script.
    if (root.dataset.theme !== "light" && root.dataset.theme !== "dark") {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("theme");
      } catch {}
      root.dataset.theme = stored === "light" ? "light" : "dark";
    }
    const update = () => setDark(root.dataset.theme === "dark");
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="shell-icon shell-theme"
          aria-label={label}
          aria-pressed={dark}
          onClick={() => {
            const root = document.documentElement;
            const next = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = next;
            try {
              localStorage.setItem("theme", next);
            } catch {}
          }}
        >
          <Sun className="shell-theme-sun" size={18} aria-hidden="true" />
          <Moon className="shell-theme-moon" size={18} aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
