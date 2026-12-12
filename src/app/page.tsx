import Link from "next/link";
import HeroVisual from "@/components/hero-visual";
import Reveal from "@/components/reveal";
import SpotlightCard from "@/components/spotlight-card";
import HomeHero, { HomeMetrics } from "@/components/home-hero";

const FEATURES = [
  {
    title: "Strictly out-of-range",
    body: "Every limit order is one-sided. No internal swap, no swap slippage, no MEV surface.",
    index: "01",
  },
  {
    title: "Wallet-native",
    body: "Connect any EVM wallet, approve one token and create the position in a single flow.",
    index: "02",
  },
  {
    title: "On-chain execution",
    body: "A keeper closes the position only after price crosses your target range.",
    index: "03",
  },
];

const PRODUCTS = [
  {
    title: "Vaults",
    href: "/vault",
    body: "ERC-4626 automated yield on WFUSE + USDC. Deposit once, keeper rotates capital.",
    tag: "Yield",
  },
  {
    title: "Limit orders",
    href: "/swap",
    body: "Single-sided Algebra V4 orders outside the active tick range. Set price, walk away.",
    tag: "Algebra V4",
  },
  {
    title: "Stake",
    href: "/stake",
    body: "Stake bbWFUSE, earn BERRY. Receipt token stays composable across the protocol.",
    tag: "BERRY",
  },
  {
    title: "Network",
    href: "/network",
    body: "Live TVL, contract addresses and token list — read straight from Fuse Mainnet.",
    tag: "On-chain",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Connect wallet",
    body: "Any EVM wallet on Fuse Mainnet. One click, no custody handoff.",
  },
  {
    n: "02",
    title: "Set your price",
    body: "Pick token, side and target range. Order sits out-of-range until market moves.",
  },
  {
    n: "03",
    title: "Keeper executes",
    body: "When price crosses your level, the keeper closes on-chain — verifiable, automatic.",
  },
];

const TICKER = [
  "Single-sided orders",
  "No swap MEV",
  "ERC-4626 vaults",
  "Fuse Mainnet",
  "Algebra V4",
  "Non-custodial",
  "Keeper bot",
  "On-chain transparency",
];

export default function HomePage() {
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <HeroVisual />
      </div>

      <HomeHero />
      <div className="mt-10">
        <HomeMetrics />
      </div>

      {/* Ticker strip */}
      <div className="marquee-wrap mt-14 border-y border-white/[0.06] bg-white/[0.015] py-3">
        <div className="marquee-track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span
              key={`${t}-${i}`}
              className="mx-6 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted"
            >
              <span className="h-1 w-1 rounded-full bg-brand/70" />
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="page-shell grid gap-4 py-16 md:grid-cols-3">
        {FEATURES.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.08}>
            <SpotlightCard className="stat-tile group h-full">
              <div className="mb-8 flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 transition-colors duration-300 group-hover:border-brand/50 group-hover:bg-brand/15">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-brand" />
                </div>
                <span className="feature-index">{item.index}</span>
              </div>
              <h2 className="font-display text-lg font-semibold tracking-[-0.03em] text-white">
                {item.title}
              </h2>
              <div className="divider-glow mt-3 h-px w-12" />
              <p className="mt-3 text-[12px] leading-5 text-muted">{item.body}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </section>

      {/* How it works */}
      <section className="page-shell py-8">
        <Reveal>
          <div className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-brand/70" />
            How it works
          </div>
          <h2 className="mt-4 max-w-[640px] font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white">
            Three steps from wallet{" "}
            <span className="gradient-text">to fill.</span>
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.1}>
              <div className="relative rounded-3xl border border-white/[0.07] bg-white/[0.02] p-6 backdrop-blur-xl">
                <span className="font-mono text-[11px] tracking-[0.2em] text-brand-soft/70">
                  {step.n}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-[12px] leading-5 text-muted">{step.body}</p>
                {i < STEPS.length - 1 && (
                  <div
                    aria-hidden
                    className="absolute -right-3 top-1/2 hidden h-px w-6 bg-gradient-to-r from-brand/50 to-transparent md:block"
                  />
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="page-shell py-16">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-brand/70" />
                Protocol surface
              </div>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white">
                Everything on Fuse,{" "}
                <span className="gradient-text">one matrix.</span>
              </h2>
            </div>
            <Link href="/network" className="btn-ghost !py-2.5 !text-[11px]">
              View contracts ↗
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.07}>
              <Link href={p.href} className="block h-full">
                <SpotlightCard className="stat-tile group flex h-full flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.04em] text-white transition-colors group-hover:text-brand-soft">
                      {p.title}
                    </h3>
                    <span className="chip">{p.tag}</span>
                  </div>
                  <p className="mt-4 flex-1 text-[12px] leading-5 text-muted">{p.body}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                      Open
                    </span>
                    <span className="text-brand-soft transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="page-shell pb-4">
        <Reveal>
          <div className="cta-panel relative overflow-hidden rounded-[2rem] border border-brand/25 px-8 py-12 text-center md:px-16 md:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-brand/25 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-brand-deep/30 blur-3xl"
            />
            <p className="eyebrow justify-center">Ready when price is</p>
            <h2 className="title-glow mx-auto mt-4 max-w-[720px] font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white">
              Place an order.{" "}
              <span className="gradient-text">Let the keeper watch.</span>
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/swap" className="btn-primary">
                Launch limit orders ↗
              </Link>
              <Link href="/points" className="btn-ghost">
                Points program
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
