"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "motion/react";
import { ChevronDown, CircleCheck, CircleX, Loader2 } from "lucide-react";
import { t, app } from "../../landing/tokens";
import type { ToolCallPart } from "../api/types";

const statusColor: Record<ToolCallPart["status"], string> = {
  queued: app.statusQueued,
  running: app.statusRunning,
  done: app.statusLive,
  failed: app.statusFailed,
};

function statusIcon(status: ToolCallPart["status"], reduce: boolean) {
  if (status === "running") return <Loader2 size={11} strokeWidth={2.25} className={reduce ? undefined : "sentinel-spin"} style={{ color: statusColor.running }} />;
  if (status === "done") return <CircleCheck size={11} strokeWidth={2.25} style={{ color: statusColor.done }} />;
  if (status === "failed") return <CircleX size={11} strokeWidth={2.25} style={{ color: statusColor.failed }} />;
  return <span style={{ width: 7, height: 7, borderRadius: t.radius.full, background: statusColor.queued, display: "inline-block" }} />;
}

export function humanTool(tool: string): string {
  if (tool.startsWith("coingecko")) return "CoinGecko · Market data";
  if (/GET_TOKEN_DATA|TOKEN/i.test(tool)) return "On-chain · Token data";
  if (/RUGCHECK/i.test(tool)) return "On-chain · Rug screen";
  if (/FETCH_PRICE/i.test(tool)) return "CoinGecko · Price";
  if (/SWAP/i.test(tool)) return "Jupiter · Swap";
  if (/ALERT/i.test(tool)) return "Alerts · Create rule";
  if (/NFT|MAGIC|TENSOR|METAPLEX/i.test(tool)) return "NFT · Marketplace";
  if (/BLINK/i.test(tool)) return "Blinks · Action";
  if (/DOMAIN|SNS/i.test(tool)) return "Domains · SNS";
  return `On-chain · ${tool}`;
}

function ToolRow({ part, reduce }: { part: ToolCallPart; reduce: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          appearance: "none",
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: t.space.sm,
          padding: `7px 10px`,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          borderRadius: t.radius.sm,
        }}
      >
        {statusIcon(part.status, reduce)}
        <span style={{ fontFamily: t.font.mono, fontSize: 12, color: t.color.text, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {humanTool(part.tool)}
        </span>
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: t.font.body, fontSize: 12, color: t.color.textMuted }}>
          {part.status === "failed" ? part.error ?? "failed" : part.summary ?? ""}
        </span>
        <ChevronDown
          size={12}
          strokeWidth={1.75}
          style={{ color: t.color.textDim, transform: open ? "rotate(180deg)" : undefined, transition: `transform ${t.dur.fast}ms linear`, flexShrink: 0 }}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (part.input || part.output) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: t.ease }}
            style={{ overflow: "hidden" }}
          >
            <pre
              className="sentinel-scroll"
              style={{
                margin: `0 10px 8px`,
                padding: t.space.md,
                background: t.color.baseDeep,
                border: `1px solid ${t.color.hairline}`,
                borderRadius: t.radius.sm,
                fontFamily: t.font.mono,
                fontSize: 11.5,
                lineHeight: 1.6,
                color: t.color.textMuted,
                overflowX: "auto",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
              }}
            >
              {part.input ? `in  ${part.input}\n` : ""}
              {part.output ? `out ${part.output}` : ""}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Renders one tool call, or a grouped accordion when a turn used several. */
export function ToolCallGroup({ parts }: { parts: ToolCallPart[] }) {
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = React.useState(false);
  if (parts.length === 0) return null;

  if (parts.length === 1) {
    return (
      <div style={{ border: `1px solid ${t.color.hairline}`, borderRadius: t.radius.md, background: t.color.surface }}>
        <ToolRow part={parts[0]!} reduce={reduce} />
      </div>
    );
  }

  const running = parts.some((p) => p.status === "running");
  const failed = parts.filter((p) => p.status === "failed").length;

  return (
    <div style={{ border: `1px solid ${t.color.hairline}`, borderRadius: t.radius.md, background: t.color.surface, overflow: "hidden" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          appearance: "none",
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: t.space.sm,
          padding: `8px 10px`,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        {running ? <Loader2 size={11} strokeWidth={2.25} className={reduce ? undefined : "sentinel-spin"} style={{ color: t.color.accent }} /> : <CircleCheck size={11} strokeWidth={2.25} style={{ color: failed ? t.color.statusFailed : t.color.pass }} />}
        <span style={{ fontFamily: t.font.body, fontSize: 12.5, color: t.color.textMuted }}>
          {running ? "Working…" : `Used ${parts.length} tools${failed ? ` · ${failed} failed` : ""}`}
        </span>
        <ChevronDown size={12} strokeWidth={1.75} style={{ marginLeft: "auto", color: t.color.textDim, transform: open ? "rotate(180deg)" : undefined, transition: `transform ${t.dur.fast}ms linear` }} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: t.ease }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ borderTop: `1px solid ${t.color.hairline}` }}>
              {parts.map((p, i) => (
                <div key={`${p.id}-${i}`} style={{ borderBottom: i < parts.length - 1 ? `1px solid ${t.color.hairline}` : undefined }}>
                  <ToolRow part={p} reduce={reduce} />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
