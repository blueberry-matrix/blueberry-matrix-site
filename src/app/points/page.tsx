"use client";

import { useMemo, useState } from "react";

const LEADERBOARD = [
  { address: "0xf122...d718e", deposited: "2,660", points: "5,852" },
  { address: "0x30B9...3833e", deposited: "1,200", points: "2,640" },
  { address: "0xbDEf...693E", deposited: "850", points: "1,870" },
  { address: "0x5396...955a", deposited: "400", points: "880" },
];

function format(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function PointsPage() {
  const [deposit, setDeposit] = useState("1000");
  const [days, setDays] = useState("30");
  const [holdsBerry, setHoldsBerry] = useState(true);

  const result = useMemo(() => {
    const amount = Number(deposit);
    const held = Math.max(0, Number(days));
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(held)) {
      return null;
    }
    let daily = amount * 1.0;
    if (holdsBerry) daily += amount * 0.2;
    if (held >= 30) daily += amount * 1.0;
    daily = Math.min(daily, amount * 2.2);
    return {
      daily,
      total: daily * held,
    };
  }, [days, deposit, holdsBerry]);

  return (
    <div className="page-shell py-10 md:py-16">
      <div className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-brand/70" />
        Points & AirDrop
      </div>
      <h1 className="mt-5 max-w-[820px] font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.9] tracking-[-0.065em] text-white">
        Points for
        <br />
        <span className="text-brand-soft">early blueberries.</span>
      </h1>
      <p className="mt-5 max-w-[620px] text-[13px] leading-6 text-muted">
        Points accrue automatically for WFUSE vault deposits. Hold BERRY for a
        bonus, and stay deposited for 30+ days to unlock the holding multiplier.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="glass rounded-2xl p-4">
          <p className="label">Base rate</p>
          <p className="mt-2 font-mono text-xl text-white">1.0 / WFUSE / day</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="label">BERRY bonus</p>
          <p className="mt-2 font-mono text-xl text-brand-soft">+0.2 / WFUSE / day</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="label">30-day loyalty</p>
          <p className="mt-2 font-mono text-xl text-white">+1.0 / WFUSE / day</p>
          <p className="mt-1 font-mono text-[9px] text-faint">max 2.2 per WFUSE/day</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass rounded-2xl p-5">
          <p className="label">Points calculator</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label mb-2">Deposit WFUSE</label>
              <input
                className="field"
                inputMode="decimal"
                value={deposit}
                onChange={(event) => setDeposit(event.target.value)}
              />
            </div>
            <div>
              <label className="label mb-2">Days held</label>
              <input
                className="field"
                inputMode="numeric"
                value={days}
                onChange={(event) => setDays(event.target.value)}
              />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-[11px] text-muted">
            <input
              type="checkbox"
              checked={holdsBerry}
              onChange={(event) => setHoldsBerry(event.target.checked)}
              className="h-4 w-4 accent-[#875cff]"
            />
            I hold BERRY (adds +0.2/WFUSE/day)
          </label>

          <div className="mt-4 rounded-xl border border-brand/25 bg-brand/[0.06] p-4">
            {result ? (
              <>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                  Estimated points
                </p>
                <p className="mt-1 font-display text-3xl font-semibold text-white">
                  {format(result.total)}
                </p>
                <p className="mt-1 font-mono text-[10px] text-brand-soft">
                  {format(result.daily)} points/day
                </p>
              </>
            ) : (
              <p className="text-[11px] text-muted">Enter a positive deposit.</p>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <p className="label">Leaderboard</p>
          <div className="mt-3 divide-y divide-white/[0.06]">
            {LEADERBOARD.map((row, index) => (
              <div
                key={row.address}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-mono text-[10px] text-white">
                    #{index + 1} {row.address}
                  </p>
                  <p className="mt-1 font-mono text-[8px] text-faint">
                    {row.deposited} WFUSE deposited
                  </p>
                </div>
                <span className="font-mono text-[11px] text-brand-soft">
                  {row.points}
                </span>
              </div>
            ))}
          </div>
          <a
            href="#airdrop"
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-brand/25 bg-brand/[0.07] px-3 py-2 text-[11px] font-semibold text-brand-soft transition-colors hover:bg-brand/[0.12]"
          >
            AirDrop — coming soon
          </a>
        </div>
      </div>

      <div className="mt-5 glass rounded-2xl p-5">
        <p className="label">Formula</p>
        <pre className="mt-3 overflow-x-auto font-mono text-[10px] leading-6 text-muted">
{`daily = deposited_wfuse * 1.0
if berry_balance > 0: daily += deposited_wfuse * 0.2
if days_held >= 30: daily += deposited_wfuse * 1.0
daily = min(daily, deposited_wfuse * 2.2)
points += daily * days_passed`}
        </pre>
      </div>
    </div>
  );
}
