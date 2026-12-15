"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { t, app } from "../../landing/tokens";
import type { ChatMessage, MessagePart, ToolCallPart } from "../api/types";
import { Markdown } from "./Markdown";
import { SourceBadge, EntityChip } from "./chips";
import { ToolCallGroup } from "./ToolCallCard";
import { TokenRiskCard, WalletScanCard, ActionPreviewCard, ActionConfirmationCard, AlertCreatedCard } from "./cards";
import { clockTime } from "../lib/format";
import { LogoMark } from "../../landing/Logo";

function CopyAction({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      aria-label="Copy message"
      onClick={() => {
        void navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      style={{
        appearance: "none",
        background: "transparent",
        border: "none",
        color: t.color.textDim,
        cursor: "pointer",
        display: "grid",
        placeItems: "center",
        width: 24,
        height: 24,
        borderRadius: t.radius.sm,
      }}
    >
      {copied ? <Check size={12} strokeWidth={2} style={{ color: t.color.pass }} /> : <Copy size={12} strokeWidth={1.75} />}
    </button>
  );
}

function AgentMark() {
  return (
    <span style={{ width: 22, height: 22, borderRadius: t.radius.sm, border: `1px solid ${t.color.hairlineStrong}`, display: "grid", placeItems: "center", flexShrink: 0, background: t.color.surface }}>
      <LogoMark size={13} />
    </span>
  );
}

function Caret() {
  const reduce = useReducedMotion() ?? false;
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: 7,
        height: 14,
        background: t.color.accent,
        marginLeft: 3,
        verticalAlign: "-2px",
        animation: reduce ? undefined : "sentinel-blink 1s step-end infinite",
      }}
    />
  );
}

/* Consecutive tool parts group into one card; other parts render in order. */
function PartsRenderer({
  parts,
  confirmation,
}: {
  parts: MessagePart[];
  confirmation?: { onConfirm: () => void; onReject: () => void; busy?: boolean } | null;
}) {
  const nodes: React.ReactNode[] = [];
  let toolBuffer: ToolCallPart[] = [];

  const flushTools = (key: string) => {
    if (toolBuffer.length === 0) return;
    nodes.push(<ToolCallGroup key={key} parts={toolBuffer} />);
    toolBuffer = [];
  };

  parts.forEach((part, i) => {
    if (part.type === "tool") {
      toolBuffer.push(part);
      return;
    }
    flushTools(`tools-${i}`);
    switch (part.type) {
      case "text":
        nodes.push(
          <p key={i} style={{ margin: 0, fontFamily: t.font.body, fontSize: 14.5, lineHeight: 1.65, color: t.color.textMuted }}>
            {part.text}
          </p>
        );
        break;
      case "markdown":
        nodes.push(<Markdown key={i} text={part.text} />);
        break;
      case "source":
        nodes.push(<SourceBadge key={i} source={part.source} tool={part.tool} fetchedAt={part.fetchedAt} />);
        break;
      case "entity":
        nodes.push(<EntityChip key={i} value={part.value} kind={part.kind} />);
        break;
      case "data": {
        const d = part.data;
        if (d.type === "tokenRisk") nodes.push(<TokenRiskCard key={i} data={d} />);
        else if (d.type === "walletScan") nodes.push(<WalletScanCard key={i} data={d} />);
        else if (d.type === "alertCreated") nodes.push(<AlertCreatedCard key={i} data={d} />);
        else if (d.type === "actionConfirmation")
          nodes.push(
            <ActionConfirmationCard
              key={i}
              data={d}
              onConfirm={confirmation?.onConfirm ?? (() => {})}
              onReject={confirmation?.onReject ?? (() => {})}
              busy={confirmation?.busy}
            />
          );
        else nodes.push(<ActionPreviewCard key={i} preview={d} />);
        break;
      }
      case "suggestions":
        nodes.push(
          <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm, paddingTop: t.space.xs }}>
            {part.items.map((item) => (
              <span
                key={item}
                style={{
                  fontFamily: t.font.mono,
                  fontSize: 12,
                  color: t.color.textMuted,
                  padding: "6px 12px",
                  border: `1px solid ${t.color.hairlineStrong}`,
                  borderRadius: t.radius.full,
                  background: "transparent",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        );
        break;
    }
  });
  flushTools("tools-final");
  return <>{nodes}</>;
}

export function Message({
  message,
  streaming,
  statusLine,
  confirmation,
}: {
  message: ChatMessage;
  streaming?: boolean;
  statusLine?: string | null;
  confirmation?: { onConfirm: () => void; onReject: () => void; busy?: boolean } | null;
}) {
  const isUser = message.role === "user";
  const reduceMotion = useReducedMotion() ?? false;
  const [hover, setHover] = React.useState(false);
  const plain = message.parts
    .map((p) => (p.type === "text" || p.type === "markdown" ? p.text : ""))
    .join(" ")
    .trim();

  if (isUser) {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end", gap: t.space.sm, alignItems: "flex-end" }}>
        <div
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          style={{
            maxWidth: "min(640px, 85%)",
            padding: `10px 14px`,
            borderRadius: `${t.radius.md}px ${t.radius.md}px 4px ${t.radius.md}px`,
            background: app.userBubble,
            border: `1px solid ${t.color.hairline}`,
            fontFamily: t.font.body,
            fontSize: 14,
            lineHeight: 1.55,
            color: t.color.text,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {message.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
        </div>
        <div style={{ opacity: hover ? 1 : 0, transition: `opacity ${t.dur.fast}ms linear`, display: "flex", alignItems: "center", gap: 4, height: 24 }}>
          <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim }}>{clockTime(message.createdAt)}</span>
          {plain && <CopyAction text={plain} />}
        </div>
      </div>
    );
  }

  const confirmPart = message.parts.find((p) => p.type === "data" && p.data.type === "actionConfirmation");

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ display: "flex", gap: t.space.md, alignItems: "flex-start" }}
    >
      <AgentMark />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: t.space.md, paddingTop: 2 }}>
        <PartsRenderer parts={message.parts} confirmation={confirmation} />
        {streaming && statusLine && (
          <div
            role="status"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontFamily: t.font.mono,
              fontSize: 12.5,
              color: t.color.accent,
              lineHeight: 1.5,
            }}
          >
            <span style={{ animation: reduceMotion ? undefined : "sentinel-blink 1.1s step-end infinite" }}>▍</span>
            {statusLine}
          </div>
        )}
        {streaming && !statusLine && <Caret />}
      </div>
      <div style={{ opacity: hover ? 1 : 0, transition: `opacity ${t.dur.fast}ms linear`, display: "flex", alignItems: "center", gap: 4, height: 24, flexShrink: 0 }}>
        <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim }}>{clockTime(message.createdAt)}</span>
        {plain && <CopyAction text={plain} />}
      </div>
    </div>
  );
}

export function StreamErrorNote({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: t.space.sm,
        padding: `${t.space.md}px ${t.space.base}px`,
        border: `1px solid rgba(236,93,98,0.35)`,
        background: t.color.riskSoft,
        borderRadius: t.radius.md,
        fontFamily: t.font.body,
        fontSize: 13,
        lineHeight: 1.5,
        color: t.color.text,
      }}
    >
      <TriangleAlert size={14} strokeWidth={1.75} style={{ color: t.color.statusFailed, flexShrink: 0, marginTop: 2 }} />
      <span style={{ flex: 1 }}>
        {message} <span style={{ color: t.color.textMuted }}>The agent says so rather than guessing.</span>
      </span>
      <button
        onClick={onRetry}
        style={{
          appearance: "none",
          background: "transparent",
          border: `1px solid ${t.color.hairlineStrong}`,
          borderRadius: t.radius.sm,
          color: t.color.text,
          fontFamily: t.font.mono,
          fontSize: 12,
          padding: `4px 10px`,
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        Retry
      </button>
    </div>
  );
}

export function SuggestionsChips({ items, onPick }: { items: string[]; onPick: (text: string) => void }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm }}>
      {items.map((item) => (
        <button
          key={item}
          onClick={() => onPick(item)}
          style={{
            appearance: "none",
            fontFamily: t.font.mono,
            fontSize: 12,
            color: t.color.textMuted,
            padding: "6px 12px",
            border: `1px solid ${t.color.hairlineStrong}`,
            borderRadius: t.radius.full,
            background: "transparent",
            cursor: "pointer",
          }}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
