"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { directionBetween } from "@/lib/nav-order";

type DirBox = { fromX: number; exitX: number };

/**
 * Route swipe transitions keyed by pathname.
 * Lives in layout (template remounts and would break AnimatePresence).
 */
export default function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const prevPath = useRef(pathname);
  // Single mutable box shared by enter/exit variants — exit always reads
  // the direction of the *current* navigation.
  const dirBox = useRef<DirBox>({ fromX: 24, exitX: -16 });

  if (prevPath.current !== pathname) {
    const dir = directionBetween(prevPath.current, pathname);
    dirBox.current.fromX =
      dir === "left" ? 80 : dir === "right" ? -80 : 28;
    dirBox.current.exitX =
      dir === "left" ? -64 : dir === "right" ? 64 : -20;
    prevPath.current = pathname;
  }

  useEffect(() => {
    prevPath.current = pathname;
  }, [pathname]);

  if (reduced) {
    return <div className="relative">{children}</div>;
  }

  return (
    <div className="relative">
      <motion.div
        aria-hidden
        key={`bar-${pathname}`}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-gradient-to-r from-brand via-brand-soft to-brand"
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          custom={dirBox.current}
          variants={{
            initial: (b: DirBox) => ({ opacity: 0, x: b.fromX }),
            animate: { opacity: 1, x: 0 },
            exit: (b: DirBox) => ({ opacity: 0, x: b.exitX }),
          }}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
