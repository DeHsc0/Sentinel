"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { t } from "../../landing/tokens";
import { useAlerts, useTelegram } from "../lib/query";
import { TelegramDialog } from "./TelegramDialog";
import { relTime } from "../lib/format";
import type { Alert } from "../api/types";

/* The backend only supports listing alerts ({title, description, status, createdAt}).
   Alerts are created by the agent in chat; the UI reads and displays, nothing else. */

function AlertCard({ alert }: { alert: Alert }) {
  const active = alert.status === "active";
  return (
    <div style={{ border: `1px solid ${t.color.hairline}`, borderRadius: t.radius.md, background: t.color.surface, padding: t.space.md, display: "flex", flexDirection: "column", gap: t.space.sm }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        <span
          style={{ width: 7, height: 7, borderRadius: t.radius.full, background: active ? t.color.pass : "rgba(233,235,226,0.35)", flexShrink: 0 }}
          aria-hidden="true"
        />
        <span style={{ fontFamily: t.font.body, fontSize: 13.5, fontWeight: 550, color: t.color.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {alert.title}
        </span>
        <span style={{ marginLeft: "auto", fontFamily: t.font.mono, fontSize: 10.5, color: active ? t.color.pass : t.color.textDim, flexShrink: 0 }}>
          {active ? "watching" : "inactive"}
        </span>
      </div>
      <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 12.5, lineHeight: 1.55, color: t.color.textMuted }}>
        {alert.description}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: t.space.md, fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim }}>
        <span>created {relTime(alert.createdAt)}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Send size={10} strokeWidth={1.75} /> Telegram
        </span>
      </div>
    </div>
  );
}

export function AlertsPanel() {
  const { data: alerts, isLoading } = useAlerts();
  const { data: telegram } = useTelegram();
  const [telegramOpen, setTelegramOpen] = React.useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${t.space.md}px ${t.space.lg}px`, borderBottom: `1px solid ${t.color.hairline}` }}>
        <span style={{ fontFamily: t.font.display, fontSize: 15, fontWeight: 620, letterSpacing: "-0.02em" }}>Alerts</span>
        <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim }}>created by the agent in chat</span>
      </div>

      {!telegram?.connected && (
        <div style={{ margin: t.space.md, padding: t.space.md, border: `1px dashed ${t.color.accentBorder}`, background: t.color.accentSoft, borderRadius: t.radius.md, display: "flex", flexDirection: "column", gap: t.space.sm }}>
          <span style={{ fontFamily: t.font.body, fontSize: 12.5, lineHeight: 1.5, color: t.color.text }}>
            Alerts are delivered on Telegram. Connect Telegram to receive them.
          </span>
          <button
            onClick={() => setTelegramOpen(true)}
            style={{
              appearance: "none",
              width: "fit-content",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: `1px solid ${t.color.accentBorder}`,
              borderRadius: t.radius.full,
              color: t.color.text,
              fontFamily: t.font.mono,
              fontSize: 11.5,
              padding: `4px 12px`,
              cursor: "pointer",
            }}
          >
            <Send size={11} strokeWidth={1.75} /> Connect Telegram
          </button>
        </div>
      )}

      <div className="sentinel-scroll" style={{ flex: 1, overflowY: "auto", minHeight: 0, padding: t.space.md, display: "flex", flexDirection: "column", gap: t.space.md }}>
        {isLoading && [0, 1, 2].map((i) => <div key={i} className="sentinel-shimmer" style={{ height: 110, borderRadius: t.radius.md }} aria-hidden="true" />)}
        {!isLoading && (alerts ?? []).length === 0 && (
          <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 13, lineHeight: 1.6, color: t.color.textDim }}>
            No alerts yet. Ask the agent in chat, for example: “alert me if SLRP's top-10 holders consolidate”.
          </p>
        )}
        {(alerts ?? []).map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
      </div>

      <TelegramDialog open={telegramOpen} onOpenChange={setTelegramOpen} />
    </div>
  );
}
