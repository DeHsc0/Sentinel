"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowDownUp, Ban, CircleCheck, CircleX, Loader2, Send } from "lucide-react";
import { t } from "../../landing/tokens";
import { SourceBadge, EntityChip } from "./chips";
import { fmtNum, fmtUsd } from "../lib/format";
import { truncateKey } from "../lib/addresses";
import type {
  ActionConfirmationData,
  ActionPreviewData,
  AlertCreatedData,
  SourceLabel,
  TokenRiskData,
  WalletScanData,
} from "../api/types";

const card: React.CSSProperties = {
  border: `1px solid ${t.color.hairlineStrong}`,
  borderRadius: t.radius.lg,
  background: t.color.baseDeep,
  overflow: "hidden",
};

function CardHead({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: t.space.md,
        padding: `10px ${t.space.base}px`,
        borderBottom: `1px solid ${t.color.hairline}`,
        background: t.color.surface2,
      }}
    >
      <span style={{ fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textDim }}>{title}</span>
      {right}
    </div>
  );
}

function MetricRow({ label, value, source }: { label: string; value: React.ReactNode; source?: SourceLabel }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: t.space.md,
        padding: `8px 0`,
        borderBottom: `1px solid ${t.color.hairline}`,
      }}
    >
      <span style={{ fontFamily: t.font.body, fontSize: 13, color: t.color.textMuted }}>{label}</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: t.space.sm, minWidth: 0 }}>
        <span style={{ fontFamily: t.font.mono, fontSize: 13, color: t.color.text, fontVariantNumeric: "tabular-nums" }}>{value}</span>
        {source && <SourceBadge source={source} />}
      </span>
    </div>
  );
}

function Flag({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: t.font.mono,
        fontSize: 11,
        padding: "2px 8px",
        borderRadius: t.radius.full,
        color: ok ? t.color.pass : t.color.accent,
        background: ok ? t.color.passSoft : t.color.accentSoft,
        border: `1px solid ${ok ? "rgba(76,195,138,0.35)" : t.color.accentBorder}`,
      }}
    >
      {ok ? <CircleCheck size={11} strokeWidth={2} /> : <CircleX size={11} strokeWidth={2} />}
      {label}
    </span>
  );
}

/* ------------------------------- TokenRiskCard ------------------------------ */

export function TokenRiskCard({ data }: { data: TokenRiskData }) {
  return (
    <div style={card}>
      <CardHead title="token risk profile · sample data" />
      <div style={{ padding: t.space.base, display: "flex", flexDirection: "column", gap: t.space.md }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: t.space.md, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: t.space.sm }}>
            <span style={{ fontFamily: t.font.display, fontSize: 17, fontWeight: 640, letterSpacing: "-0.02em" }}>{data.ticker}</span>
            <span style={{ fontFamily: t.font.mono, fontSize: 12, color: t.color.textMuted }}>{data.name}</span>
          </div>
          <EntityChip value={data.mint} kind="mint" />
        </div>

        <div>
          <MetricRow label="Price" value={fmtUsd(data.price, true)} source={data.sources.price} />
          <MetricRow label="Market cap" value={fmtUsd(data.marketCap)} source={data.sources.marketCap} />
          <MetricRow label="24h volume" value={fmtUsd(data.volume24h)} source={data.sources.volume24h} />
          <MetricRow label="Liquidity" value={fmtUsd(data.liquidity)} source={data.sources.liquidity} />
          <MetricRow label="Holders" value={fmtNum(data.holders)} source={data.sources.holders} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm, paddingTop: t.space.md }}>
            <Flag ok={data.mintAuthority === "revoked"} label={`Mint authority ${data.mintAuthority}`} />
            <Flag ok={data.freezeAuthority === "revoked"} label={`Freeze authority ${data.freezeAuthority}`} />
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: t.font.mono,
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: t.radius.full,
                color: data.top10SharePct > 60 ? t.color.accent : t.color.pass,
                background: data.top10SharePct > 60 ? t.color.accentSoft : t.color.passSoft,
                border: `1px solid ${data.top10SharePct > 60 ? t.color.accentBorder : "rgba(76,195,138,0.35)"}`,
              }}
            >
              Top-10 holders {data.top10SharePct}%
            </span>
          </div>
        </div>

        {/* holder distribution, largest first */}
        <div>
          <div style={{ display: "flex", height: 12, borderRadius: t.radius.full, overflow: "hidden", gap: 2 }}>
            {data.holderShares.map((share, i) => (
              <div
                key={i}
                style={{
                  width: `${share}%`,
                  background: i === 0 ? t.color.accent : `rgba(233,235,226,${0.26 - i * 0.018})`,
                  borderRadius: 2,
                }}
              />
            ))}
            <div style={{ flex: 1, background: "rgba(233,235,226,0.06)", borderRadius: 2 }} />
          </div>
          <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim, display: "inline-block", marginTop: 6 }}>
            supply share · largest holders first
          </span>
        </div>

        <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 13, lineHeight: 1.55, color: t.color.textMuted }}>
          {data.riskNote}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------ WalletScanCard ------------------------------ */

export function WalletScanCard({ data }: { data: WalletScanData }) {
  const [sortDesc, setSortDesc] = React.useState(true);
  const holdings = React.useMemo(
    () => [...data.holdings].sort((a, b) => (sortDesc ? b.valueUsd - a.valueUsd : a.valueUsd - b.valueUsd)),
    [data.holdings, sortDesc]
  );
  const flagColor = { pass: t.color.pass, warn: t.color.accent, risk: t.color.statusFailed } as const;

  return (
    <div style={card}>
      <CardHead
        title="wallet scan · sample data"
        right={
          <button
            onClick={() => setSortDesc((v) => !v)}
            style={{
              appearance: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: "none",
              color: t.color.textDim,
              fontFamily: t.font.mono,
              fontSize: 11,
              cursor: "pointer",
              padding: 0,
            }}
            aria-label={`Sort by value, currently ${sortDesc ? "high to low" : "low to high"}`}
          >
            <ArrowDownUp size={11} strokeWidth={1.75} /> value {sortDesc ? "↓" : "↑"}
          </button>
        }
      />
      <div style={{ padding: t.space.base, display: "flex", flexDirection: "column", gap: t.space.md }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: t.space.md, flexWrap: "wrap" }}>
          <EntityChip value={data.address} kind="wallet" />
          <span style={{ fontFamily: t.font.mono, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{fmtUsd(data.totalValueUsd)}</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12.5 }}>
            <thead>
              <tr>
                {["token", "amount", "value", "share", "risk"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${t.color.hairlineStrong}`, fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim, fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => (
                <tr key={h.mint}>
                  <td style={{ padding: "7px 10px", borderBottom: `1px solid ${t.color.hairline}`, fontFamily: t.font.mono }}>
                    {h.symbol}
                  </td>
                  <td style={{ padding: "7px 10px", borderBottom: `1px solid ${t.color.hairline}`, fontFamily: t.font.mono, fontVariantNumeric: "tabular-nums", color: t.color.textMuted }}>
                    {fmtNum(h.amount)}
                  </td>
                  <td style={{ padding: "7px 10px", borderBottom: `1px solid ${t.color.hairline}`, fontFamily: t.font.mono, fontVariantNumeric: "tabular-nums" }}>
                    {fmtUsd(h.valueUsd, true)}
                  </td>
                  <td style={{ padding: "7px 10px", borderBottom: `1px solid ${t.color.hairline}`, fontFamily: t.font.mono, fontVariantNumeric: "tabular-nums", color: t.color.textMuted }}>
                    {h.sharePct.toFixed(1)}%
                  </td>
                  <td style={{ padding: "7px 10px", borderBottom: `1px solid ${t.color.hairline}` }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 7, height: 7, borderRadius: t.radius.full, background: flagColor[h.risk], flexShrink: 0 }} />
                      <span style={{ fontFamily: t.font.body, fontSize: 11.5, color: t.color.textMuted, whiteSpace: "nowrap" }}>{h.note}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- ActionPreviewCard ---------------------------- */

function PreviewRows({ preview }: { preview: ActionPreviewData }) {
  if (preview.kind === "swap") {
    return (
      <>
        <MetricRow label={`From`} value={`${fmtNum(preview.inputAmount)} ${preview.inputSymbol}`} />
        <MetricRow label={`To (expected)`} value={`≈ ${fmtNum(preview.outputAmount)} ${preview.outputSymbol}`} />
        <MetricRow label="Route" value={preview.route} />
        <MetricRow label="Price impact" value={`${preview.priceImpactPct.toFixed(2)}%`} />
        <MetricRow label="Max slippage" value={`${preview.slippagePct}%`} />
        <MetricRow label="Network fee" value={`${preview.networkFeeSol} SOL`} />
      </>
    );
  }
  if (preview.kind === "transfer") {
    return (
      <>
        <MetricRow label="Amount" value={`${fmtNum(preview.amount)} ${preview.symbol}`} />
        <MetricRow label="From" value={<EntityChip value={preview.from} kind="wallet" />} />
        <MetricRow label="To" value={<EntityChip value={preview.to} kind="wallet" />} />
        <MetricRow label="Network fee" value={`${preview.networkFeeSol} SOL`} />
      </>
    );
  }
  return (
    <>
      <MetricRow label="Action" value={preview.action} />
      <MetricRow label="Collection" value={preview.collection} />
      <MetricRow label="Item" value={truncateKey(preview.item)} />
      {preview.priceSol !== undefined && <MetricRow label="Price" value={`${preview.priceSol} SOL`} />}
      <MetricRow label="Marketplace" value={preview.marketplace} />
    </>
  );
}

export function ActionPreviewCard({ preview }: { preview: ActionPreviewData }) {
  return (
    <div style={card}>
      <CardHead title="action preview · nothing executed" />
      <div style={{ padding: `${t.space.sm}px ${t.space.base}px` }}>
        <PreviewRows preview={preview} />
      </div>
    </div>
  );
}

/* --------------------------- ActionConfirmationCard ------------------------- */

const stateMeta: Record<ActionConfirmationData["state"], { label: string; color: string }> = {
  proposed: { label: "needs your signature", color: t.color.accent },
  "awaiting-signature": { label: "waiting for wallet…", color: t.color.accent },
  submitted: { label: "submitted", color: t.color.info },
  confirmed: { label: "confirmed", color: t.color.pass },
  failed: { label: "failed", color: t.color.statusFailed },
  rejected: { label: "rejected", color: t.color.textDim },
  expired: { label: "expired", color: t.color.textDim },
};

export function ActionConfirmationCard({
  data,
  onConfirm,
  onReject,
  busy,
}: {
  data: ActionConfirmationData;
  onConfirm: () => void;
  onReject: () => void;
  busy?: boolean;
}) {
  const meta = stateMeta[data.state];
  const terminal = ["confirmed", "rejected", "failed", "expired"].includes(data.state);
  const awaiting = data.state === "awaiting-signature" || busy;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: t.ease }}
      style={{
        ...card,
        borderLeft: `2px solid ${meta.color}`,
      }}
    >
      <CardHead
        title="confirm and sign"
        right={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: t.font.mono, fontSize: 11, color: meta.color }}>
            {awaiting && <Loader2 size={11} strokeWidth={2} className="sentinel-spin" />}
            {meta.label}
          </span>
        }
      />
      <div style={{ padding: t.space.base, display: "flex", flexDirection: "column", gap: t.space.md }}>
        <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 13.5, lineHeight: 1.55, color: t.color.text }}>{data.action}</p>
        <div style={{ padding: `0 ${t.space.xs}px` }}>
          <PreviewRows preview={data.preview} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: t.space.sm, flexWrap: "wrap", fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textMuted }}>
          <span>signer</span>
          <EntityChip value={data.signerWallet} kind="wallet" />
        </div>
        {data.signature && (
          <div style={{ display: "flex", alignItems: "center", gap: t.space.sm, flexWrap: "wrap" }}>
            <CircleCheck size={13} strokeWidth={2} style={{ color: t.color.pass }} />
            <EntityChip value={data.signature} kind="signature" />
          </div>
        )}
        {data.failureReason && (
          <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 12.5, color: t.color.statusFailed }}>{data.failureReason}</p>
        )}
        {data.state === "proposed" && (
          <div style={{ display: "flex", gap: t.space.sm }}>
            <button
              onClick={onConfirm}
              style={{
                appearance: "none",
                border: `1px solid ${t.color.accent}`,
                background: t.color.accent,
                color: "#151005",
                borderRadius: t.radius.md,
                height: 36,
                padding: `0 16px`,
                fontFamily: t.font.body,
                fontSize: 13.5,
                fontWeight: 550,
                cursor: "pointer",
              }}
            >
              Confirm &amp; sign
            </button>
            <button
              onClick={onReject}
              style={{
                appearance: "none",
                border: `1px solid ${t.color.hairlineStrong}`,
                background: "transparent",
                color: t.color.textMuted,
                borderRadius: t.radius.md,
                height: 36,
                padding: `0 16px`,
                fontFamily: t.font.body,
                fontSize: 13.5,
                fontWeight: 550,
                cursor: "pointer",
              }}
            >
              Reject
            </button>
          </div>
        )}
        {awaiting && (
          <p style={{ margin: 0, fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textDim }}>
            Approve or reject in your wallet. Nothing executes without your signature.
          </p>
        )}
        {terminal && (
          <p style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 6, fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textDim }}>
            {data.state === "confirmed" ? <CircleCheck size={11} strokeWidth={2} style={{ color: t.color.pass }} /> : <Ban size={11} strokeWidth={1.75} />}
            {data.state === "confirmed" ? "Signed and broadcast." : data.state === "rejected" ? "Nothing was signed." : "This action did not complete."}
          </p>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------- AlertCreatedCard --------------------------- */

const metricLabels: Record<AlertCreatedData["condition"]["metric"], string> = {
  "price-move": "Price move",
  "holder-concentration": "Holder concentration",
  "liquidity-drop": "Liquidity drop",
  "large-transfer": "Large transfer",
  "wallet-activity": "Wallet activity",
};

export function AlertCreatedCard({ data }: { data: AlertCreatedData }) {
  return (
    <div style={{ ...card, borderLeft: `2px solid ${t.color.accent}` }}>
      <CardHead
        title="alert created"
        right={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: t.font.mono, fontSize: 11, color: t.color.textMuted }}>
            <Send size={10} strokeWidth={1.75} /> {data.channel}
          </span>
        }
      />
      <div style={{ padding: t.space.base, display: "flex", flexDirection: "column", gap: t.space.sm }}>
        <MetricRow label="Watches" value={metricLabels[data.condition.metric]} />
        <MetricRow label="Target" value={<EntityChip value={data.condition.target} kind="mint" />} />
        <MetricRow label="Condition" value={data.condition.threshold} />
        <MetricRow label="Cooldown" value={`${data.condition.cooldownMinutes} min`} />
        <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 12.5, color: t.color.textMuted }}>
          One Telegram message per trigger, respecting the cooldown.
        </p>
      </div>
    </div>
  );
}

export function CardSkeleton({ height = 220 }: { height?: number }) {
  return (
    <div style={{ ...card, height }} className="sentinel-shimmer" aria-hidden="true" />
  );
}
