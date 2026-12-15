"use client";

import * as React from "react";
import { ArrowUp, Square, X } from "lucide-react";
import { t } from "../../landing/tokens";
import { classifyEntity, truncateKey } from "../lib/addresses";

/* Composer: auto-growing textarea, Enter to send, Shift+Enter newline,
   stop while streaming, paste-a-mint helper. Chat-only, no persistence. */

export type ComposerProps = {
  value: string;
  onChange: (text: string) => void;
  onSend: (finalText: string) => void;
  onStop?: () => void;
  streaming?: boolean;
  disabled?: boolean;
  placeholder?: string;
  variant?: "docked" | "hero";
  quickActions?: string[];
  onQuickAction?: (text: string) => void;
  id?: string;
};

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  disabled,
  placeholder = "Ask about a token, a wallet, an alert…",
  variant = "docked",
  quickActions,
  onQuickAction,
  id,
}: ComposerProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [chips, setChips] = React.useState<string[]>([]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const send = () => {
    if (streaming || disabled) return;
    const chipsText = chips.length ? `\n\nAddresses: ${chips.join(", ")}` : "";
    const text = `${value.trim()}${chipsText}`;
    if (!text.trim()) return;
    setChips([]);
    onChange("");
    onSend(text);
  };

  const handleSendClick = () => {
    if (streaming && onStop) {
      onStop();
      return;
    }
    send();
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").trim();
    const kind = classifyEntity(pasted);
    if (kind && (kind === "mint" || kind === "wallet" || kind === "signature")) {
      e.preventDefault();
      setChips((c) => (c.includes(pasted) ? c : [...c, pasted]));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSendClick();
    }
  };

  const isHero = variant === "hero";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: t.space.sm, minWidth: 0, width: "100%" }}>
      {quickActions && quickActions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm, justifyContent: isHero ? "center" : "flex-start" }}>
          {quickActions.map((qa) => (
            <button
              key={qa}
              onClick={() => onQuickAction?.(qa)}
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
              {qa}
            </button>
          ))}
        </div>
      )}

      {chips.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm }}>
          {chips.map((chip) => (
            <span
              key={chip}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: t.font.mono,
                fontSize: 11.5,
                color: t.color.text,
                padding: "4px 10px",
                background: t.color.accentSoft,
                border: `1px solid ${t.color.accentBorder}`,
                borderRadius: t.radius.full,
              }}
            >
              {truncateKey(chip)}
              <button
                aria-label={`Remove ${truncateKey(chip)}`}
                onClick={() => setChips((c) => c.filter((x) => x !== chip))}
                style={{ appearance: "none", background: "transparent", border: "none", color: t.color.textDim, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}
              >
                <X size={11} strokeWidth={2} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: t.space.sm,
          padding: t.space.sm,
          borderRadius: isHero ? t.radius.xl : t.radius.lg,
          border: `1px solid ${t.color.hairlineStrong}`,
          background: t.color.surface,
          boxShadow: isHero ? "0 16px 48px rgba(0,0,0,0.4)" : undefined,
        }}
      >
        <textarea
          id={id}
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={onPaste}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={disabled && !streaming}
          rows={1}
          aria-label="Message the agent"
          style={{
            flex: 1,
            resize: "none",
            background: "transparent",
            border: "none",
            outline: "none",
            color: t.color.text,
            fontFamily: t.font.body,
            fontSize: 14.5,
            lineHeight: 1.5,
            padding: `8px 10px`,
            minHeight: 38,
            maxHeight: 200,
          }}
        />
        <button
          onClick={handleSendClick}
          disabled={disabled && !streaming}
          aria-label={streaming ? "Stop generating" : "Send message"}
          style={{
            appearance: "none",
            width: 36,
            height: 36,
            borderRadius: t.radius.md,
            display: "grid",
            placeItems: "center",
            border: "1px solid transparent",
            background: streaming ? t.color.surface3 : t.color.accent,
            color: streaming ? t.color.text : "#151005",
            cursor: disabled && !streaming ? "not-allowed" : "pointer",
            opacity: disabled && !streaming ? 0.4 : 1,
            flexShrink: 0,
          }}
        >
          {streaming ? <Square size={12} strokeWidth={2.5} /> : <ArrowUp size={15} strokeWidth={2.5} />}
        </button>
      </div>
      {variant === "docked" && (
        <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim, textAlign: "center" }}>
          Verify before you sign. Not financial advice.
        </span>
      )}
    </div>
  );
}
