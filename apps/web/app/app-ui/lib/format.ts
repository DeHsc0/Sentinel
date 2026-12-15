import { formatDistanceToNowStrict, isToday, isYesterday, differenceInDays } from "date-fns";

export function relTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

export type GroupKey = "Pinned" | "Today" | "Yesterday" | "Previous 7 days" | "Older";

export function groupKey(iso: string): GroupKey {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Older";
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  if (differenceInDays(new Date(), d) <= 7) return "Previous 7 days";
  return "Older";
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdPrecise = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 6 });

export function fmtUsd(n: number, precise = false): string {
  return precise ? usdPrecise.format(n) : usd.format(n);
}

export function fmtCompact(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function fmtNum(n: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
}

export function clockTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}
