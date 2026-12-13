"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HeroMotion({ children }: { children: ReactNode }) {
  const copy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = copy.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || preference.matches) return;
    let active = true;
    let cancel: (() => void) | undefined;
    const update = () => {
      if (preference.matches) cancel?.();
    };
    preference.addEventListener("change", update);
    void import("motion/mini")
      .then(({ animate }) => {
        if (!active || preference.matches) return;
        const entrance = animate(
          element,
          {
            transform: ["translateY(5px)", "translateY(0)"],
            opacity: [0.88, 1],
          },
          { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
        );
        cancel = () => entrance.cancel();
      })
      .catch(() => {
        // The server-rendered hero is complete without the optional entrance.
      });
    return () => {
      active = false;
      cancel?.();
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={copy} className="hero-signature-copy">
      {children}
    </div>
  );
}
