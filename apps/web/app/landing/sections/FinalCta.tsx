"use client";

import { motion } from "motion/react";
import { t } from "../tokens";
import { WalletConnect } from "../WalletConnect";

export function FinalCta() {
  return (
    <section style={{ borderTop: `1px solid ${t.color.hairline}`, background: t.color.baseDeep }}>
      <div
        style={{
          maxWidth: t.maxWidth,
          margin: "0 auto",
          padding: `${t.space.sectionLg}px ${t.space.lg}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: t.space.lg,
        }}
      >
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: t.ease }}
          style={{
            margin: 0,
            fontFamily: t.font.display,
            fontSize: "clamp(30px, 4.4vw, 52px)",
            fontWeight: 650,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            color: t.color.text,
            maxWidth: "22ch",
          }}
        >
          Know the position before it costs you.
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: t.ease }}
          style={{ display: "flex", flexDirection: "column", gap: t.space.md, alignItems: "flex-start" }}
        >
          <WalletConnect size="lg" />
          <span
            style={{
              fontFamily: t.font.mono,
              fontSize: 12,
              color: t.color.textDim,
            }}
          >
            wallet connection is the login · nothing is signed until you sign it
          </span>
        </motion.div>
      </div>
    </section>
  );
}
