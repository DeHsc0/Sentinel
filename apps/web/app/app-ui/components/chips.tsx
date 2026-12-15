"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ExternalLink, Check, Copy } from "lucide-react";
import { t } from "../../landing/tokens";
import type { SourceLabel } from "../api/types";
import { classifyEntity, explorerUrl, truncateKey } from "../lib/addresses";

/* Source badges + entity chips. Tooltips answer "where did this number come from?" */

export function SourceBadge({
  source,
  tool,
  fetchedAt,
}: {
  source: SourceLabel;
  tool?: string;
  fetchedAt?: string;
}) {
  const label = source === "coingecko" ? "CoinGecko" : "On-chain";
  const onchain = source === "on-chain";
  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontFamily: t.font.mono,
              fontSize: 10.5,
              letterSpacing: "0.02em",
              padding: "2px 7px",
              borderRadius: t.radius.full,
              color: onchain ? t.color.info : t.color.textMuted,
              background: onchain ? t.color.infoSoft : "rgba(233,235,226,0.06)",
              border: `1px solid ${onchain ? "rgba(143,165,199,0.3)" : t.color.hairline}`,
              cursor: "default",
              verticalAlign: "middle",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={6}
            style={{
              background: t.color.surface3,
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.sm,
              padding: `6px 10px`,
              fontFamily: t.font.mono,
              fontSize: 11,
              color: t.color.textMuted,
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              maxWidth: 260,
            }}
          >
            {tool ? `${tool}` : "source"}
            {fetchedAt ? ` · fetched ${new Date(fetchedAt).toLocaleTimeString()}` : ""}
            <TooltipPrimitive.Arrow width={10} height={5} fill={t.color.surface3} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

export function EntityChip({ value, kind }: { value: string; kind?: "mint" | "wallet" | "signature" | "domain" }) {
  const [copied, setCopied] = React.useState(false);
  const resolvedKind = kind ?? classifyEntity(value) ?? "wallet";
  const label = resolvedKind === "domain" ? value : truncateKey(value);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: t.font.mono,
        fontSize: 12,
        padding: "2px 8px",
        background: t.color.surface2,
        border: `1px solid ${t.color.hairlineStrong}`,
        borderRadius: t.radius.full,
        color: t.color.text,
        verticalAlign: "middle",
      }}
    >
      {resolvedKind === "signature" ? "tx " : ""}
      <a
        href={explorerUrl(resolvedKind, value)}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "inherit", textDecoration: "none" }}
      >
        {label}
        <ExternalLink size={10} strokeWidth={1.75} style={{ color: t.color.textDim, marginLeft: 4, verticalAlign: "middle" }} />
      </a>
      <button
        aria-label={`Copy ${resolvedKind} ${value}`}
        onClick={() => {
          void navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }}
        style={{
          appearance: "none",
          background: "transparent",
          border: "none",
          padding: 0,
          color: t.color.textDim,
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
        }}
      >
        {copied ? <Check size={11} strokeWidth={2} style={{ color: t.color.pass }} /> : <Copy size={11} strokeWidth={1.75} />}
      </button>
    </span>
  );
}
