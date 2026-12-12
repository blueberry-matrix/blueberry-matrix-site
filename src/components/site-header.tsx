"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";

const LINKS = [
  { label: "Vault", href: "/vault" },
  { label: "Stake", href: "/stake" },
  { label: "Points", href: "/points" },
  { label: "Swap", href: "/swap" },
  { label: "Network", href: "/network" },
  { label: "Tokenomics", href: "/tokenomics" },
  { label: "Governance", href: "/governance" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5"
    >
      <div className="header-shell mx-auto flex max-w-[1440px] items-center gap-3 rounded-full border border-white/[0.08] bg-ink/75 px-3 py-2 shadow-glass backdrop-blur-2xl md:px-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/[0.08] bg-brand/15 transition-colors duration-300 group-hover:border-brand/40 group-hover:bg-brand/25">
            <Image
              src="/berry-logo.svg"
              alt="Blueberry Matrix"
              width={28}
              height={28}
              priority
            />
          </span>
          <span className="hidden leading-none sm:block">
            <span className="block font-display text-[13px] font-semibold tracking-[-0.02em] text-white">
              Blueberry Matrix
            </span>
            <span className="mt-1 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-faint">
              <i className="h-1 w-1 rounded-full bg-brand shadow-[0_0_8px_#875cff]" />
              Fuse Mainnet
            </span>
          </span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none]">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-white/[0.1] text-white shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]"
                    : "text-muted hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0">
          <ConnectButton showBalance={false} chainStatus="icon" />
        </div>
      </div>
    </motion.header>
  );
}
