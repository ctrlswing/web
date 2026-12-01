"use client";

import { useEffect } from "react";

type QuietPage = { keys?: () => () => void };

// Keys click when pressed (Quiet Page Button: Sound). lib/quiet-page.js is the design
// system's components/bundle.js, copied unchanged; it only runs in the browser.
export function KeySounds() {
  useEffect(() => {
    let off: (() => void) | undefined;
    let cancelled = false;
    import("@/lib/quiet-page.js").then(() => {
      const qp = (window as unknown as { QuietPage?: QuietPage }).QuietPage;
      if (!cancelled) off = qp?.keys?.();
    });
    return () => {
      cancelled = true;
      off?.();
    };
  }, []);
  return null;
}
