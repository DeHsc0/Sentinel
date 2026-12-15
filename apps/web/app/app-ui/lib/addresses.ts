/* Solana entity detection + explorer links. Explorer is one constant so it stays configurable. */

export const EXPLORER_BASE = "https://solscan.io";

const BASE58 = /[1-9A-HJ-NP-Za-km-z]{32,44}/g;

export type EntityKind = "mint" | "wallet" | "signature" | "domain";

export function classifyEntity(value: string): EntityKind | null {
  const v = value.trim();
  if (/^[a-zA-Z0-9-]{1,32}\.sol$/i.test(v)) return "domain";
  if (/^[1-9A-HJ-NP-Za-km-z]{87,88}$/.test(v)) return "signature";
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v)) {
    // mint vs wallet is not locally decidable; the UI presents both neutrally
    return v === "So11111111111111111111111111111111111111112" ? "mint" : "wallet";
  }
  return null;
}

export function findEntities(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(BASE58)) out.add(m[0]);
  for (const m of text.matchAll(/[a-zA-Z0-9-]{1,32}\.sol/gi)) out.add(m[0]);
  return [...out];
}

export function truncateKey(value: string): string {
  if (value.length <= 12) return value;
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

export function explorerUrl(kind: EntityKind, value: string): string {
  switch (kind) {
    case "signature":
      return `${EXPLORER_BASE}/tx/${value}`;
    case "domain":
      return `${EXPLORER_BASE}/account/${value}`;
    default:
      return `${EXPLORER_BASE}/account/${value}`;
  }
}
