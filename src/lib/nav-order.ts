"use client";

/** Ordered nav positions — index defines swipe direction between pages. */
export const NAV_ORDER = [
  "/",
  "/vault",
  "/stake",
  "/points",
  "/swap",
  "/network",
  "/tokenomics",
  "/governance",
] as const;

export type SwipeDir = "left" | "right" | "none";

export function navIndex(pathname: string): number {
  const clean = pathname.replace(/\/$/, "") || "/";
  const i = NAV_ORDER.indexOf(clean as (typeof NAV_ORDER)[number]);
  return i === -1 ? -1 : i;
}

/**
 * Direction the NEW page should enter from:
 * moving forward in menu → enter from right (slide left feel)
 * moving backward → enter from left
 */
export function directionBetween(from: string, to: string): SwipeDir {
  const a = navIndex(from);
  const b = navIndex(to);
  if (a === -1 || b === -1 || a === b) return "none";
  return b > a ? "left" : "right";
}

export function neighborPath(pathname: string, step: 1 | -1): string | null {
  const i = navIndex(pathname);
  if (i === -1) return null;
  const next = i + step;
  if (next < 0 || next >= NAV_ORDER.length) return null;
  return NAV_ORDER[next];
}
