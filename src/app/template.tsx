"use client";

import type { ReactNode } from "react";

/**
 * Kept as a thin pass-through: real swipe transitions live in
 * RouteTransition (layout-level) so AnimatePresence survives navigation.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
