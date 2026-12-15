"use client";

import * as React from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { t } from "../tokens";
import { Section, SectionHead, SourceTag } from "../primitives";

function Step({
  index,
  title,
  body,
  children,
}: {
  index: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: t.ease }}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: t.space.md,
        padding: `${t.space.xl}px 0`,
        borderTop: `1px solid ${t.color.hairline}`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: t.space.md }}>
        <span
          style={{
            fontFamily: t.font.mono,
            fontSize: t.size.mono,
            color: t.color.accent,
            letterSpacing: "0.04em",
          }}
        >
          {index}
        </span>
        <h3
          style={{
            margin: 0,
            fontFamily: t.font.display,
            fontSize: "clamp(22px, 2.6vw, 30px)",
            fontWeight: 630,
            letterSpacing: "-0.025em",
            color: t.color.text,
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: 0,
            fontFamily: t.font.body,
            fontSize: 15,
            lineHeight: 1.65,
            color: t.color.textMuted,
            maxWidth: "58ch",
          }}
        >
          {body}
        </p>
      </div>
      {children}
    </motion.div>
  );
}

function SignRequestMock() {
  return (
    <div
      style={{
        display: "grid",
        gap: t.space.md,
        background: t.color.surface,
        border: `1px solid ${t.color.hairlineStrong}`,
        borderRadius: t.radius.md,
        padding: t.space.base,
        maxWidth: 420,
      }}
      aria-label="Example wallet signature request"
    >
      <div style={{ display: "flex", alignItems: "center", gap: t.space.sm }}>
        <ShieldCheck size={15} strokeWidth={1.75} style={{ color: t.color.pass }} />
        <span style={{ fontFamily: t.font.body, fontSize: 13, fontWeight: 550, color: t.color.text }}>
          Signature request
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, fontFamily: t.font.mono, fontSize: 12, color: t.color.textMuted }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>action</span>
          <span style={{ color: t.color.text }}>swap 1.00 SOL → SLRP</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>route</span>
          <span style={{ color: t.color.text }}>Jupiter</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>max slippage</span>
          <span style={{ color: t.color.text }}>0.5%</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>network fee</span>
          <span style={{ color: t.color.text }}>~0.00005 SOL</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: t.space.sm }}>
        <span
          style={{
            flex: 1,
            textAlign: "center",
            padding: "8px 0",
            borderRadius: t.radius.sm,
            background: t.color.accent,
            color: "#151005",
            fontFamily: t.font.body,
            fontSize: 13,
            fontWeight: 550,
          }}
        >
          Approve
        </span>
        <span
          style={{
            flex: 1,
            textAlign: "center",
            padding: "8px 0",
            borderRadius: t.radius.sm,
            border: `1px solid ${t.color.hairlineStrong}`,
            color: t.color.textMuted,
            fontFamily: t.font.body,
            fontSize: 13,
            fontWeight: 550,
          }}
        >
          Reject
        </span>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <SourceTag source="on-chain" />
      </div>
    </div>
  );
}

export function HowItWorks() {
  const railRef = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 0.75", "end 0.35"],
  });
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <Section id="how-it-works">
      <div style={{ marginBottom: t.space.xl }}>
        <SectionHead
          index="02 / how it works"
          title="You read it, then you sign it."
          lead="Nothing moves without your approval. The agent shows what will happen, what it costs, and what could go wrong, before it touches the chain."
        />
      </div>

      <div ref={railRef} style={{ position: "relative", display: "grid", gridTemplateColumns: "auto 1fr", gap: t.space.xl }}>
        {/* scroll progress rail */}
        <div
          aria-hidden="true"
          style={{
            width: 2,
            background: t.color.hairline,
            borderRadius: t.radius.full,
            overflow: "hidden",
            alignSelf: "stretch",
          }}
        >
          <motion.div
            style={{
              width: "100%",
              height: "100%",
              background: t.color.accent,
              originY: 0,
              scaleY: reduce ? 1 : progress,
            }}
          />
        </div>

        <div>
          <Step
            index="step 01"
            title="Connect your wallet"
            body="Login is your wallet. No email, no account, no custody: Sentinel never holds keys, and connecting grants nothing on-chain."
          />
          <Step
            index="step 02"
            title="Ask anything"
            body="Risk analysis, wallet scans, prices, portfolio questions. The agent pulls CoinGecko market data and verifies the critical facts on-chain, and tells you which is which."
          />
          <Step
            index="step 03"
            title="Review and sign, or just get the alert"
            body="For swaps, transfers and other actions, you get the full request first: route, size, fees, slippage, authority risk. You approve in your own wallet. For monitoring, the alert fires to Telegram when the rule triggers."
          >
            <SignRequestMock />
          </Step>
        </div>
      </div>
    </Section>
  );
}
