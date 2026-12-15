"use client";

import * as React from "react";
import { useReducedMotion, motion } from "motion/react";
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from "recharts";
import { BellPlus, CircleCheck, TriangleAlert } from "lucide-react";
import { t } from "../tokens";
import { SourceTag, StatusPill } from "../primitives";

/* Fictional token, clearly illustrative data */
const holders = [
  { rank: "1", pct: 17.2 },
  { rank: "2", pct: 11.4 },
  { rank: "3", pct: 8.9 },
  { rank: "4", pct: 6.8 },
  { rank: "5", pct: 5.4 },
  { rank: "6", pct: 4.3 },
  { rank: "7", pct: 3.2 },
  { rank: "8", pct: 2.1 },
  { rank: "9", pct: 1.9 },
  { rank: "10", pct: 1.6 },
];

const TOTAL = 9;
const MARKS = [300, 1000, 1900, 3100, 3500, 3900, 4300, 4700, 5600];
const HOLD_MS = 5200;

function Step({
  on,
  children,
  block = true,
}: {
  on: boolean;
  children: React.ReactNode;
  block?: boolean;
}) {
  return (
    <motion.div
      animate={{
        opacity: on ? 1 : 0,
        y: on ? 0 : 8,
        scale: on ? 1 : 0.99,
      }}
      initial={false}
      transition={{ duration: 0.35, ease: t.ease }}
      style={{
        pointerEvents: on ? "auto" : "none",
        display: block ? "flex" : undefined,
        flexDirection: block ? "column" : undefined,
        gap: block ? t.space.md : undefined,
        marginTop: block ? undefined : 0,
      }}
    >
      {children}
    </motion.div>
  );
}

function Row({ label, value, source }: { label: string; value: string; source: "coingecko" | "on-chain" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: t.space.md,
        padding: "9px 0",
        borderBottom: `1px solid ${t.color.hairline}`,
      }}
    >
      <span style={{ fontFamily: t.font.body, fontSize: 13, color: t.color.textMuted }}>{label}</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: t.space.sm }}>
        <span
          style={{
            fontFamily: t.font.mono,
            fontSize: 13,
            color: t.color.text,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value}
        </span>
        <SourceTag source={source} />
      </span>
    </div>
  );
}

export default function HeroMock() {
  const reduce = useReducedMotion() ?? false;
  const [shown, setShown] = React.useState(0);
  const [run, setRun] = React.useState(0);

  React.useEffect(() => {
    if (reduce) {
      setShown(TOTAL);
      return;
    }
    let cancelled = false;
    let elapsed = 0;
    let idx = 0;

    const schedule = () => {
      const at = MARKS[idx];
      if (at === undefined || cancelled) {
        if (!cancelled) {
          setTimeout(() => {
            if (cancelled) return;
            setShown(0);
            setRun((r) => r + 1);
          }, HOLD_MS);
        }
        return;
      }
      const delay = at - elapsed;
      elapsed = at;
      idx += 1;
      setTimeout(() => {
        if (cancelled) return;
        setShown(idx);
        schedule();
      }, delay);
    };

    schedule();
    return () => {
      cancelled = true;
    };
  }, [run, reduce]);

  const vis = (n: number) => (reduce ? true : shown >= n);

  return (
    <div
      style={{
        width: "100%",
        background: t.color.surface,
        border: `1px solid ${t.color.hairlineStrong}`,
        borderRadius: t.radius.xl,
        overflow: "hidden",
        boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
      }}
    >
      {/* panel header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: t.space.md,
          padding: `10px ${t.space.lg}px`,
          borderBottom: `1px solid ${t.color.hairline}`,
          background: t.color.surface2,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontFamily: t.font.mono,
            fontSize: 11.5,
            color: t.color.textDim,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: t.radius.full,
              background: t.color.pass,
              animation: reduce ? undefined : "sentinel-pulse 2.4s ease-in-out infinite",
            }}
          />
          sentinel · agent session
        </span>
        <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>
          sample output · illustrative data
        </span>
      </div>

      <div style={{ padding: `${t.space.lg}px`, display: "flex", flexDirection: "column", gap: t.space.md }}>
        {/* user message */}
        <Step on={vis(1)}>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div
              style={{
                maxWidth: "70%",
                padding: "10px 14px",
                borderRadius: `${t.radius.md}px ${t.radius.md}px 4px ${t.radius.md}px`,
                background: "rgba(233,235,226,0.07)",
                border: `1px solid ${t.color.hairline}`,
                fontFamily: t.font.body,
                fontSize: 13.5,
                color: t.color.text,
              }}
            >
              Risk check on SLRP
            </div>
          </div>
        </Step>

        {/* intent lines — mirrors the SSE intent events the API streams */}
        <Step on={vis(2) && !vis(5)}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontFamily: t.font.mono,
              fontSize: 12,
              color: t.color.textDim,
            }}
          >
            <span style={{ opacity: 0.7, animation: reduce ? undefined : "sentinel-blink 1.1s step-end infinite" }}>▍</span>
            reading CoinGecko market data…
          </div>
        </Step>
        <Step on={vis(5) && !vis(7)}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontFamily: t.font.mono,
              fontSize: 12,
              color: t.color.accent,
            }}
          >
            <span style={{ animation: reduce ? undefined : "sentinel-blink 1.1s step-end infinite" }}>▍</span>
            verifying on-chain authorities…
          </div>
        </Step>

        {/* agent readout */}
        <Step on={vis(3)}>
          <div
            style={{
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.md,
              background: t.color.baseDeep,
              padding: t.space.base,
              display: "flex",
              flexDirection: "column",
              gap: t.space.md,
            }}
          >
            {/* identity */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: t.space.md, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: t.space.sm }}>
                <span style={{ fontFamily: t.font.display, fontSize: 16, fontWeight: 640, letterSpacing: "-0.02em", color: t.color.text }}>
                  SLRP
                </span>
                <span style={{ fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textDim }}>
                  Slurp · Solana
                </span>
              </div>
              <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>
                SLRpXf…kQ2m · 6 decimals
              </span>
            </div>

            {/* market rows */}
            <Step on={vis(4)}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Row label="Price" value="$0.00421 (−6.2% / 24h)" source="coingecko" />
                <Row label="Market cap" value="$8.4M" source="coingecko" />
                <Row label="24h volume" value="$1.2M" source="coingecko" />
                <Row label="Liquidity" value="$310K" source="coingecko" />
              </div>
            </Step>

            {/* on-chain checks */}
            <Step on={vis(5)}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm, alignItems: "center" }}>
                <StatusPill level="pass" label="Mint authority revoked" />
                <StatusPill level="pass" label="Freeze authority revoked" />
                <StatusPill level="warn" label="Top-10 holders 61%" />
                <SourceTag source="on-chain" />
              </div>

              <Step on={vis(6)}>
                <div style={{ height: 132, margin: `0 -${t.space.sm}px` }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={holders} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 8 }}>
                      <XAxis type="number" hide domain={[0, 20]} />
                      <YAxis
                        type="category"
                        dataKey="rank"
                        width={22}
                        tick={{ fill: "rgba(233,235,226,0.4)", fontSize: 10, fontFamily: t.font.mono }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(233,235,226,0.04)" }}
                        contentStyle={{
                          background: t.color.surface3,
                          border: `1px solid ${t.color.hairlineStrong}`,
                          borderRadius: t.radius.sm,
                          fontFamily: t.font.mono,
                          fontSize: 11,
                          color: t.color.text,
                          padding: "4px 8px",
                        }}
                        formatter={(value) => [`${value}%`, "supply"]}
                      />
                      <Bar dataKey="pct" barSize={7} radius={[0, 3, 3, 0]} isAnimationActive={false}>
                        {holders.map((h, i) => (
                          <Cell key={h.rank} fill={i === 0 ? t.color.accent : "rgba(233,235,226,0.22)"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>
                  top-10 holder share of supply, largest first
                </span>
              </Step>
            </Step>

            {/* verdict */}
            <Step on={vis(7)}>
              <p
                style={{
                  margin: 0,
                  display: "flex",
                  gap: t.space.sm,
                  alignItems: "flex-start",
                  fontFamily: t.font.body,
                  fontSize: 13,
                  lineHeight: 1.55,
                  color: t.color.textMuted,
                }}
              >
                <TriangleAlert size={14} strokeWidth={1.75} style={{ color: t.color.accent, flexShrink: 0, marginTop: 2 }} />
                High volatility and a concentrated top-10. No rug signature: authorities revoked, liquidity reported. Data from CoinGecko, checks verified on-chain.
              </p>
            </Step>
          </div>
        </Step>

        {/* follow-up chip */}
        <Step on={vis(8)} block={false}>
          <button
            style={{
              appearance: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: t.space.sm,
              padding: "9px 14px",
              background: t.color.accentSoft,
              border: `1px solid ${t.color.accentBorder}`,
              borderRadius: t.radius.full,
              color: t.color.accent,
              fontFamily: t.font.mono,
              fontSize: 12,
              cursor: "default",
            }}
          >
            <BellPlus size={13} strokeWidth={1.75} />
            Set an alert · top-10 holders &gt; 60% → Telegram
            <CircleCheck size={13} strokeWidth={1.75} style={{ opacity: vis(9) ? 1 : 0.2, transition: `opacity ${t.dur.base}ms linear` }} />
          </button>
        </Step>
      </div>
    </div>
  );
}
