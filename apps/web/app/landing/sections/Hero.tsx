"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { t } from "../tokens";
import { Btn } from "../primitives";
import { WalletConnect } from "../WalletConnect";

const HeroMock = dynamic(() => import("./HeroMock"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      style={{
        height: 520,
        borderRadius: t.radius.xl,
        background: t.color.surface,
        border: `1px solid ${t.color.hairline}`,
      }}
    />
  ),
});

export function Hero() {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        borderBottom: `1px solid ${t.color.hairline}`,
      }}
    >
      {/* faint terminal grid, masked to the top of the viewport */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(233,235,226,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(233,235,226,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 20%, transparent 75%)",
          pointerEvents: "none",
        }}
      />

      <div
        className="sentinel-hero-grid"
        style={{
          position: "relative",
          maxWidth: t.maxWidth,
          margin: "0 auto",
          padding: `${t.space.xxxl}px ${t.space.lg}px ${t.space.section}px`,
          display: "grid",
          gridTemplateColumns: "minmax(0, 5fr) minmax(0, 6fr)",
          gap: `${t.space.xxxl}px`,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: t.space.lg }}>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: t.ease }}
            style={{
              margin: 0,
              fontFamily: t.font.display,
              fontSize: t.size.display,
              fontWeight: 660,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              color: t.color.text,
              textWrap: "balance",
            }}
          >
            Check the chain, not just the chart.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: t.ease }}
            style={{
              margin: 0,
              fontFamily: t.font.body,
              fontSize: 17,
              lineHeight: 1.6,
              color: t.color.textMuted,
              maxWidth: "52ch",
            }}
          >
            Sentinel is an AI co-pilot for Solana. It researches tokens with CoinGecko market
            data, verifies the risk on-chain, and watches your positions for you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: t.ease }}
            style={{ display: "flex", gap: t.space.md, flexWrap: "wrap", alignItems: "center" }}
          >
            <WalletConnect size="lg" />
            <Btn variant="secondary" size="lg" href="#how-it-works">
              See how it works
            </Btn>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            style={{
              margin: 0,
              fontFamily: t.font.mono,
              fontSize: 12,
              letterSpacing: "0.01em",
              color: t.color.textDim,
            }}
          >
            Connect a wallet to log in. Alerts arrive on Telegram.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: t.ease }}
        >
          <HeroMock />
        </motion.div>
      </div>
    </section>
  );
}
