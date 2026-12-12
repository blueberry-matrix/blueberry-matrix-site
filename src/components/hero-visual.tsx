"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const HeroCanvas = dynamic(() => import("@/components/hero-canvas"), {
  ssr: false,
  loading: () => null,
});

const MatrixRain = dynamic(() => import("@/components/matrix-rain"), {
  ssr: false,
  loading: () => null,
});

export default function HeroVisual() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(window.matchMedia("(min-width: 768px)").matches);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Denser matrix rain only in the hero */}
      {enabled && (
        <div className="absolute inset-0">
          <MatrixRain opacity={0.12} className="!absolute" />
        </div>
      )}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(135,92,255,0.2),transparent_58%)]" />
      <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_50%_30%,black_20%,transparent_75%)]" />
      {enabled && <HeroCanvas />}
      <motion.div
        aria-hidden
        animate={{ y: [0, -14, 0], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8%] top-[18%] h-48 w-48 rounded-full bg-brand/20 blur-3xl md:h-72 md:w-72"
      />
      <motion.div
        aria-hidden
        animate={{ y: [0, 10, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute left-[12%] top-[42%] h-36 w-36 rounded-full bg-brand-deep/25 blur-3xl md:h-56 md:w-56"
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
    </div>
  );
}
