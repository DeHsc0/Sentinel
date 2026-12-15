"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { t } from "../../landing/tokens";
import { Composer } from "./Composer";

/* Single-viewport start screen. No scroll: heading, one line, a few
   suggestions, and the composer, centered. */

const suggestions = [
  "Run due diligence on a token",
  "Scan my wallet for risky tokens",
  "What's moving in long-tail Solana today?",
  "Alert me if a token's top holders consolidate",
];

export function StartScreen({
  draft,
  busy,
  error,
  onDraftChange,
  onSend,
}: {
  draft: string;
  busy?: boolean;
  error?: string | null;
  onDraftChange: (text: string) => void;
  onSend: (text: string) => void;
}) {
  const reduce = useReducedMotion() ?? false;

  const fade = (i: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.06 * i, ease: t.ease },
  });

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `${t.space.lg}px`,
      }}
    >
      <div style={{ width: "min(640px, 100%)", display: "flex", flexDirection: "column", alignItems: "center", gap: t.space.xl }}>
        <motion.div {...fade(0)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: t.space.md, textAlign: "center" }}>
          <h1
            style={{
              margin: 0,
              fontFamily: t.font.display,
              fontSize: "clamp(26px, 3.2vw, 36px)",
              fontWeight: 640,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            What are we looking into?
          </h1>
          <p
            style={{
              margin: 0,
              fontFamily: t.font.body,
              fontSize: 14,
              lineHeight: 1.6,
              color: t.color.textMuted,
              maxWidth: "52ch",
            }}
          >
            Paste a mint or a wallet, or ask anything. Every number is labeled by source, and nothing moves until you sign.
          </p>
        </motion.div>

        <motion.div {...fade(1)} style={{ display: "flex", flexWrap: "wrap", gap: t.space.sm, justifyContent: "center" }}>
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => onDraftChange(s)}
              style={{
                appearance: "none",
                fontFamily: t.font.mono,
                fontSize: 12,
                color: t.color.textMuted,
                padding: `7px 14px`,
                border: `1px solid ${t.color.hairlineStrong}`,
                borderRadius: t.radius.full,
                background: "transparent",
                cursor: "pointer",
              }}
            >
              {s}
            </button>
          ))}
        </motion.div>

        <motion.div {...fade(2)} style={{ width: "100%", display: "flex", flexDirection: "column", gap: t.space.md, alignItems: "center" }}>
          <Composer
            variant="hero"
            value={draft}
            onChange={onDraftChange}
            onSend={onSend}
            disabled={busy}
            placeholder="Paste a mint, a wallet, or ask anything"
          />
          {busy && (
            <span role="status" style={{ fontFamily: t.font.mono, fontSize: 12, color: t.color.textMuted }}>
              Starting conversation…
            </span>
          )}
          {error && (
            <span role="alert" style={{ fontFamily: t.font.body, fontSize: 12.5, color: t.color.statusFailed }}>
              {error}
            </span>
          )}
        </motion.div>
      </div>
    </div>
  );
}
