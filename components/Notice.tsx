import type { ReactNode } from "react";

// One line saying what just happened after an action. Words, not color.
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="qp-notice" role="status">
      {children}
    </p>
  );
}
