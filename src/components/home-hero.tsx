"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import Counter from "@/components/counter";

const STATS = [
  { label: "Vault TVL", value: "Live", note: "WFUSE + USDC" },
  { label: "Venue", value: "Algebra V4", note: "Fuse Mainnet" },
  { label: "Order type", value: "Single-sided", note: "Out-of-range only" },
  { label: "Custody", value: "Non-custodial", note: "Wallet-signed" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HomeHero() {
  const reduced = useReducedMotion();
  const motionProps = reduced
    ? {}
    : { variants: container, initial: "hidden" as const, animate: "show" as const };

  return (
    <section className="relative isolate flex min-h-[calc(100svh-6rem)] items-end overflow-hidden pb-12 pt-20">
      <div className="page-shell relative z-10 w-full">
        <motion.div {...motionProps}>
          <motion.div variants={item} className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-brand/70" />
            Fuse Mainnet · DeFi × Governance
          </motion.div>

          <motion.h1
            variants={item}
            className="title-glow mt-6 max-w-[1050px] font-display text-[clamp(3.2rem,9vw,8rem)] font-semibold leading-[0.84] tracking-[-0.075em] text-white"
          >
            Blueberry
            <br />
            <span className="gradient-text">Matrix.</span>
          </motion.h1>

          <motion.div
            variants={item}
            className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end"
          >
            <div className="max-w-[520px]">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-soft">
                The Voice of the Streets on Fuse
              </p>
              <p className="mt-4 text-[13px] leading-6 text-muted">
                A transparent yield vault, an Algebra-powered limit order
                engine, a live network radar and a governance layer for the
                people building on Fuse.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="chip">Vault</span>
                <span className="chip">Limit orders</span>
                <span className="chip">Stake</span>
                <span className="chip chip-live">
                  <i className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live on Fuse
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/swap" className="btn-primary">
                Place a limit order ↗
              </Link>
              <Link href="/vault" className="btn-ghost">
                Explore vaults
              </Link>
            </div>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-14 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.07] pt-6 md:grid-cols-4"
          >
            {STATS.map((stat) => (
              <div key={stat.label} className="border-l border-brand/25 py-1 pl-4">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-faint">
                  {stat.label}
                </p>
                <p className="mt-2 font-display text-lg font-semibold tracking-[-0.04em] text-white md:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-[10px] text-faint">{stat.note}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Decorative floating orbs sit above the visual layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute left-[18%] top-[28%] h-2 w-2 animate-float-slow rounded-full bg-brand/70 shadow-[0_0_16px_#875cff]" />
        <div className="absolute right-[22%] top-[42%] h-1.5 w-1.5 animate-float rounded-full bg-brand-soft/80 shadow-[0_0_12px_#b8a4ff]" />
        <div className="absolute left-[42%] top-[18%] h-1 w-1 animate-float-fast rounded-full bg-white/50" />
      </div>
    </section>
  );
}

export function HomeMetrics() {
  return (
    <section className="page-shell">
      <div className="glass grid grid-cols-2 gap-px overflow-hidden rounded-3xl md:grid-cols-4">
        {[
          { label: "Swap slippage", value: 0, suffix: "%", note: "No internal swap" },
          { label: "Keeper interval", value: 5, suffix: " min", note: "GitHub Actions" },
          { label: "Share standard", value: 4626, prefix: "ERC-", note: "Vault shares" },
          { label: "Chain ID", value: 122, note: "Fuse Mainnet" },
        ].map((m) => (
          <div
            key={m.label}
            className="group relative bg-white/[0.02] p-6 transition-colors duration-300 hover:bg-white/[0.04]"
          >
            <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <p className="label mb-0">{m.label}</p>
            <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
              <Counter value={m.value} prefix={m.prefix ?? ""} suffix={m.suffix ?? ""} />
            </p>
            <p className="mt-2 text-[11px] text-faint">{m.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
