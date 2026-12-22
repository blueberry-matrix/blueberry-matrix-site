"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const STORAGE_KEY = "bm-intro-seen";

/**
 * Full-screen splash: "Blueberry Matrix" holds ~0.55s, then drops down.
 * Once per browser session.
 */
export default function IntroSplash() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "show" | "exit">("idle");

  useEffect(() => {
    if (reduced) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // private mode — still show once
    }

    setPhase("show");
    const hold = window.setTimeout(() => setPhase("exit"), 550);
    const done = window.setTimeout(() => {
      setPhase("idle");
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // ignore
      }
    }, 1000);

    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(done);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          key="intro"
          aria-hidden={phase === "exit"}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeIn" }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(135,92,255,0.2),transparent_65%)]" />
          <motion.div
            className="relative px-6 text-center"
            animate={
              phase === "exit"
                ? { y: 140, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={{
              duration: phase === "exit" ? 0.4 : 0.35,
              ease: phase === "exit" ? [0.4, 0, 0.2, 1] : [0.22, 1, 0.36, 1],
            }}
          >
            <motion.p
              className="font-mono text-[10px] uppercase tracking-[0.35em] text-brand-soft"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.3 }}
            >
              Fuse Mainnet
            </motion.p>
            <h1 className="title-glow mt-3 font-display text-[clamp(2.4rem,10vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.06em] text-white">
              Blueberry <span className="gradient-text">Matrix.</span>
            </h1>
            <motion.div
              className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-brand to-transparent"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.22, duration: 0.35 }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
