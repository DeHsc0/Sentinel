"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, Copy, Send, X } from "lucide-react";
import { toast } from "sonner";
import { t } from "../../landing/tokens";
import { api } from "../api";
import { useQueryClient } from "@tanstack/react-query";
import { setMockTelegramConnected } from "../api/mock";

/* Bot username placeholder — change it once the Sentinel bot is live. */
const BOT_USERNAME = "your_sentinel_bot";

const dialogContent: React.CSSProperties = {
  position: "fixed",
  zIndex: 91,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "min(440px, calc(100vw - 32px))",
  background: t.color.surface,
  border: `1px solid ${t.color.hairlineStrong}`,
  borderRadius: t.radius.xl,
  padding: t.space.xl,
  outline: "none",
};

export function TelegramDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const qc = useQueryClient();
  const [token, setToken] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [checking, setChecking] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    void api
      .telegramLinkToken()
      .then(setToken)
      .catch(() => setToken(""));
  }, [open]);

  const command = `/start ${token || "YOUR_LINK_HASH"}`;

  /* Manual check only — the user presses the button after sending /start. */
  const checkNow = async () => {
    setChecking(true);
    try {
      const status = await api.telegramStatus();
      if (status.connected) {
        /* Cache write, not a refetch. */
        qc.setQueryData(["telegram"], status);
        setMockTelegramConnected(true);
        toast.success("Telegram connected. Alerts will arrive here.");
        onOpenChange(false);
      } else {
        setWaiting(true);
        toast("Not connected yet. Send the /start command to the bot first.");
      }
    } catch {
      toast.error("Could not check the connection status right now.");
    } finally {
      setChecking(false);
    }
  };

  const step: React.CSSProperties = { display: "flex", gap: t.space.md, alignItems: "baseline" };
  const stepNum: React.CSSProperties = { fontFamily: t.font.mono, fontSize: 11, color: t.color.accent, flexShrink: 0 };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(7,8,6,0.72)", backdropFilter: "blur(4px)" }} />
        <DialogPrimitive.Content style={dialogContent}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: t.space.base }}>
            <DialogPrimitive.Title style={{ margin: 0, fontFamily: t.font.display, fontSize: 17, fontWeight: 620, letterSpacing: "-0.02em" }}>
              Connect Telegram
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                aria-label="Close dialog"
                style={{ appearance: "none", background: "transparent", border: `1px solid ${t.color.hairlineStrong}`, borderRadius: t.radius.md, width: 30, height: 30, display: "grid", placeItems: "center", color: t.color.textMuted, cursor: "pointer" }}
              >
                <X size={14} strokeWidth={1.75} />
              </button>
            </DialogPrimitive.Close>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
            <div style={step}>
              <span style={stepNum}>1</span>
              <span style={{ fontFamily: t.font.body, fontSize: 13.5, lineHeight: 1.5, color: t.color.text }}>
                Open Telegram and search for{" "}
                <span style={{ fontFamily: t.font.mono, fontSize: 12.5, color: t.color.accent }}>{BOT_USERNAME}</span>. Open the
                bot chat — the name ends in <span style={{ fontFamily: t.font.mono, fontSize: 12.5 }}>bot</span>.
              </span>
            </div>
            <div style={step}>
              <span style={stepNum}>2</span>
              <span style={{ fontFamily: t.font.body, fontSize: 13.5, lineHeight: 1.5, color: t.color.text }}>
                Send this command to the bot, exactly as it is:
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: t.space.md,
                padding: `10px 12px`,
                background: t.color.baseDeep,
                border: `1px solid ${t.color.hairlineStrong}`,
                borderRadius: t.radius.md,
              }}
            >
              <code
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontFamily: t.font.mono,
                  fontSize: 12.5,
                  color: t.color.text,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {command}
              </code>
              <button
                aria-label="Copy the /start command"
                onClick={() => {
                  void navigator.clipboard.writeText(command);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                style={{
                  appearance: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "transparent",
                  border: `1px solid ${t.color.hairlineStrong}`,
                  borderRadius: t.radius.sm,
                  color: t.color.textMuted,
                  fontFamily: t.font.mono,
                  fontSize: 11.5,
                  padding: `4px 10px`,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {copied ? <Check size={12} strokeWidth={2} style={{ color: t.color.pass }} /> : <Copy size={12} strokeWidth={1.75} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div style={step}>
              <span style={stepNum}>3</span>
              <span style={{ fontFamily: t.font.body, fontSize: 13.5, lineHeight: 1.5, color: t.color.textMuted }}>
                Once the bot replies, come back here and press Check now.
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: t.space.md }}>
              <button
                onClick={() => void checkNow()}
                disabled={checking}
                style={{
                  appearance: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  height: 38,
                  padding: `0 16px`,
                  background: t.color.accent,
                  color: "#151005",
                  border: `1px solid ${t.color.accent}`,
                  borderRadius: t.radius.md,
                  fontFamily: t.font.body,
                  fontSize: 13.5,
                  fontWeight: 550,
                  cursor: checking ? "wait" : "pointer",
                }}
              >
                <Send size={13} strokeWidth={1.75} /> Check now
              </button>
              {waiting && (
                <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textMuted }}>
                  <span style={{ width: 7, height: 7, borderRadius: t.radius.full, background: t.color.accent }} />
                  Waiting for connection…
                </span>
              )}
            </div>

            {token === "" && (
              <p style={{ margin: 0, fontFamily: t.font.body, fontSize: 12, color: t.color.textDim }}>
                The link hash is unreachable right now — plug the bot username and the hash flow into this dialog once the bot is live.
              </p>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
