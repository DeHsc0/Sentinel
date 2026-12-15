"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { BellPlus, Info, Send } from "lucide-react";
import { t } from "../tokens";
import { Section, SelectField, Btn } from "../primitives";

type Rule = { id: number; text: string };

const ruleOptions = [
  { value: "holders", label: "Top-10 holders % exceeds" },
  { value: "liquidity", label: "Liquidity drops by %" },
  { value: "wallet", label: "Wallet sends more than SOL" },
  { value: "price", label: "Price moves by %" },
];

const defaultRules: Rule[] = [
  { id: 1, text: "top-10 holders > 60% → Telegram" },
  { id: 2, text: "liquidity drops 30% → Telegram" },
];

export function Alerts() {
  const [ruleType, setRuleType] = React.useState("holders");
  const [value, setValue] = React.useState("60");
  const [rules, setRules] = React.useState<Rule[]>(defaultRules);
  const [triggered, setTriggered] = React.useState<Rule | null>(null);
  const nextId = React.useRef(3);

  const addRule = () => {
    const prefix =
      ruleType === "holders"
        ? "top-10 holders > "
        : ruleType === "liquidity"
          ? "liquidity drops "
          : ruleType === "wallet"
            ? "wallet sends > "
            : "price moves ";
    const text = `${prefix}${value || "…"}${ruleType === "wallet" ? " SOL" : "%"} → Telegram`;
    setRules((r) => [{ id: nextId.current++, text }, ...r].slice(0, 4));
  };

  const fireTest = () => {
    const source = triggered ?? rules[0];
    if (!source) return;
    setTriggered(source);
  };

  return (
    <Section id="alerts">
      <div
        className="sentinel-alerts-split"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 5fr) minmax(0, 6fr)",
          gap: `${t.space.xxxl}px`,
          alignItems: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: t.space.lg }}>
          <span
            style={{
              fontFamily: t.font.mono,
              fontSize: t.size.mono,
              color: t.color.textDim,
              letterSpacing: "0.04em",
            }}
          >
            03 / alerts
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: t.font.display,
              fontSize: t.size.h2,
              fontWeight: 640,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: t.color.text,
            }}
          >
            The chain moves while you sleep. You get the message.
          </h2>
          <p
            style={{
              margin: 0,
              fontFamily: t.font.body,
              fontSize: 15.5,
              lineHeight: 1.65,
              color: t.color.textMuted,
              maxWidth: "56ch",
            }}
          >
            Set rules for the things that actually change a position: holder concentration,
            liquidity drain, large outgoing transfers, price moves. When a rule triggers,
            Sentinel sends a Telegram message with the numbers.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
            {[
              { n: "1", text: "Connect your wallet. Login is the wallet." },
              { n: "2", text: "Connect Telegram to receive the alerts." },
            ].map((s) => (
              <div key={s.n} style={{ display: "flex", gap: t.space.md, alignItems: "baseline" }}>
                <span
                  style={{
                    fontFamily: t.font.mono,
                    fontSize: 12,
                    color: t.color.accent,
                    flexShrink: 0,
                  }}
                >
                  {s.n}
                </span>
                <span style={{ fontFamily: t.font.body, fontSize: 14.5, color: t.color.text }}>
                  {s.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* rule-builder mock */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: t.space.md,
            background: t.color.surface,
            border: `1px solid ${t.color.hairlineStrong}`,
            borderRadius: t.radius.xl,
            padding: t.space.lg,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: t.space.md,
              paddingBottom: t.space.sm,
              borderBottom: `1px solid ${t.color.hairline}`,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: t.font.mono, fontSize: 12, color: t.color.textDim }}>
              <BellPlus size={13} strokeWidth={1.75} /> rule builder · mock
            </span>
            <PopoverPrimitive.Root>
              <PopoverPrimitive.Trigger
                aria-label="How rules work"
                style={{
                  appearance: "none",
                  background: "transparent",
                  border: `1px solid ${t.color.hairlineStrong}`,
                  borderRadius: t.radius.full,
                  width: 24,
                  height: 24,
                  display: "grid",
                  placeItems: "center",
                  color: t.color.textDim,
                  cursor: "pointer",
                }}
              >
                <Info size={13} strokeWidth={1.75} />
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                  sideOffset={6}
                  style={{
                    maxWidth: 260,
                    padding: t.space.md,
                    background: t.color.surface3,
                    border: `1px solid ${t.color.hairlineStrong}`,
                    borderRadius: t.radius.md,
                    fontFamily: t.font.body,
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: t.color.textMuted,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
                  }}
                >
                  Rules are checked on-chain. A triggering event sends one Telegram message with
                  the values at trigger time.
                  <PopoverPrimitive.Arrow width={10} height={5} fill={t.color.surface3} />
                </PopoverPrimitive.Content>
              </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>
          </div>

          <div className="sentinel-rule-row" style={{ display: "grid", gridTemplateColumns: "1fr 96px auto", gap: t.space.sm, alignItems: "center" }}>
            <SelectField
              ariaLabel="Alert condition"
              value={ruleType}
              onValueChange={setRuleType}
              options={ruleOptions}
            />
            <input
              aria-label="Threshold value"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ""))}
              inputMode="decimal"
              style={{
                height: 40,
                padding: "0 12px",
                background: t.color.surface2,
                border: `1px solid ${t.color.hairlineStrong}`,
                borderRadius: t.radius.md,
                color: t.color.text,
                fontFamily: t.font.mono,
                fontSize: 13,
                fontVariantNumeric: "tabular-nums",
                outline: "none",
                minWidth: 0,
                width: "100%",
              }}
            />
            <Btn onClick={addRule} style={{ height: 40 }}>
              Add rule
            </Btn>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: t.space.sm }}>
            <AnimatePresence initial={false}>
              {rules.map((rule) => (
                <motion.div
                  key={rule.id}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: t.ease }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: t.space.md,
                    padding: "9px 12px",
                    background: t.color.surface2,
                    border: `1px solid ${t.color.hairline}`,
                    borderRadius: t.radius.sm,
                    fontFamily: t.font.mono,
                    fontSize: 12.5,
                    color: t.color.text,
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {rule.text}
                  </span>
                  <button
                    aria-label={`Delete rule ${rule.text}`}
                    onClick={() => setRules((r) => r.filter((x) => x.id !== rule.id))}
                    style={{
                      appearance: "none",
                      background: "transparent",
                      border: "none",
                      color: t.color.textDim,
                      fontFamily: t.font.mono,
                      fontSize: 12,
                      cursor: "pointer",
                      flexShrink: 0,
                      padding: "2px 4px",
                    }}
                  >
                    ✕
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <Btn
            variant="secondary"
            onClick={fireTest}
            style={{ alignSelf: "flex-start", fontFamily: t.font.mono, fontSize: 12.5 }}
          >
            Trigger test alert
          </Btn>

          {/* telegram notification */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: t.space.sm,
              background: t.color.baseDeep,
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.md,
              padding: t.space.md,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: t.font.mono, fontSize: 11.5, color: t.color.textDim }}>
              <Send size={12} strokeWidth={1.75} /> Sentinel Alerts bot · Telegram
            </span>
            <div style={{ minHeight: 74, display: "flex", alignItems: "flex-start" }}>
              <AnimatePresence mode="wait">
                {triggered ? (
                  <motion.div
                    key={triggered.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.4, ease: t.ease }}
                    role="status"
                    style={{
                      maxWidth: "92%",
                      padding: "10px 14px",
                      background: "rgba(233,235,226,0.05)",
                      border: `1px solid ${t.color.hairline}`,
                      borderRadius: "14px 14px 14px 4px",
                      fontFamily: t.font.body,
                      fontSize: 13,
                      lineHeight: 1.55,
                      color: t.color.text,
                    }}
                  >
                    <span style={{ color: t.color.accent, fontFamily: t.font.mono, fontSize: 11 }}>
                      ALERT
                    </span>
                    <br />
                    {triggered.text.replace("→ Telegram", "")} triggered on the token you monitor.
                    Current values attached: price, liquidity, top-10 share.
                  </motion.div>
                ) : (
                  <motion.span
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ fontFamily: t.font.mono, fontSize: 12, color: t.color.textDim }}
                  >
                    no trigger yet — press “Trigger test alert”
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
