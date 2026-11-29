"use client";

const DISTRIBUTION = [
  {
    category: "Team",
    share: 25,
    amount: "5,000",
    notes: "6-month lock + vesting (1/6 per month after unlock)",
    color: "#875cff",
  },
  {
    category: "Liquidity",
    share: 25,
    amount: "5,000",
    notes: "BERRY/WFUSE pool on Voltage. Locked.",
    color: "#a78bfa",
  },
  {
    category: "AirDrop",
    share: 25,
    amount: "5,000",
    notes: "Distributed in phases. Early users get 1.1x bonus.",
    color: "#c4b5fd",
  },
  {
    category: "Ecosystem Fund",
    share: 12.5,
    amount: "2,500",
    notes: "Partnerships (Solid, Fuse), Bribes, Audit.",
    color: "#6d28d9",
  },
  {
    category: "Vault Liquidity Boost",
    share: 12.5,
    amount: "2,500",
    notes: "BerryStaking rewards for bbWFUSE. Spread over 2-3y.",
    color: "#4c1d95",
  },
];

export default function TokenomicsPage() {
  let offset = 0;
  const segments = DISTRIBUTION.map((item) => {
    const segment = { ...item, offset };
    offset += item.share;
    return segment;
  });

  return (
    <div className="page-shell py-10 md:py-16">
      <div className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-brand/70" />
        Tokenomics
      </div>
      <h1 className="mt-5 max-w-[820px] font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.9] tracking-[-0.065em] text-white">
        BERRY Token
        <br />
        <span className="text-brand-soft">Distribution.</span>
      </h1>
      <p className="mt-5 max-w-[620px] text-[13px] leading-6 text-muted">
        Total supply: 20,000 BERRY. The allocation below covers team, liquidity,
        airdrop, ecosystem and bbWFUSE staking rewards.
      </p>

      <section className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="glass rounded-2xl p-5">
          <p className="label">BERRY allocation</p>
          <div className="mx-auto mt-4 max-w-[260px]">
            <svg viewBox="0 0 120 120" className="h-auto w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="18"
              />
              {segments.map((item) => (
                <circle
                  key={item.category}
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke={item.color}
                  strokeWidth="18"
                  pathLength={100}
                  strokeDasharray={`${item.share} ${100 - item.share}`}
                  strokeDashoffset={-item.offset}
                />
              ))}
            </svg>
          </div>
          <div className="mt-4 space-y-2">
            {DISTRIBUTION.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2 text-[11px] text-muted">
                  <i
                    className="h-2 w-2 rounded-full"
                    style={{ background: item.color }}
                  />
                  {item.category}
                </span>
                <span className="font-mono text-[10px] text-white">
                  {item.share}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass overflow-hidden rounded-2xl">
          <div className="border-b border-white/[0.07] p-5">
            <p className="label mb-0">BERRY Token Distribution</p>
            <p className="mt-1 font-mono text-[10px] text-faint">
              Total Supply: 20,000 BERRY
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[8px] uppercase tracking-[0.14em] text-faint">
                  <th className="px-4 py-3 font-normal">Category</th>
                  <th className="px-4 py-3 font-normal">Share</th>
                  <th className="px-4 py-3 font-normal">Amount</th>
                  <th className="px-4 py-3 font-normal">Vesting / Notes</th>
                </tr>
              </thead>
              <tbody>
                {DISTRIBUTION.map((item) => (
                  <tr
                    key={item.category}
                    className="border-b border-white/[0.05] last:border-0"
                  >
                    <td className="px-4 py-3 text-[11px] font-medium text-white">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-brand-soft">
                      {item.share}%
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-white">
                      {item.amount}
                    </td>
                    <td className="px-4 py-3 text-[10px] leading-4 text-muted">
                      {item.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-white/[0.02]">
                  <td className="px-4 py-3 text-[10px] font-semibold text-white">
                    Total
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-white">
                    100%
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-white">
                    20,000
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
