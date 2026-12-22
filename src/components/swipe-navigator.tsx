"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { neighborPath } from "@/lib/nav-order";

/**
 * Horizontal swipe on touch devices → navigate to prev/next page in menu order.
 * Ignores vertical scrolls and UI controls (inputs, buttons).
 */
export default function SwipeNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("input, textarea, select, button, a, [data-no-swipe]")
      ) {
        start.current = null;
        return;
      }
      start.current = { x: t.clientX, y: t.clientY, t: Date.now() };
      locked.current = false;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || locked.current) return;
      const t = e.changedTouches[0];
      if (!t) return;

      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      const dt = Date.now() - s.t;

      // Need a clear horizontal gesture, reasonably fast, long enough
      if (dt > 700) return;
      if (Math.abs(dx) < 64) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.4) return;

      // swipe left on screen → next page; swipe right → previous
      const step: 1 | -1 = dx < 0 ? 1 : -1;
      const target = neighborPath(pathname, step);
      if (!target) return;

      locked.current = true;
      router.push(target);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [pathname, router]);

  return null;
}
