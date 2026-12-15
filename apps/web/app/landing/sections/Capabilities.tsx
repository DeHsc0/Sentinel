"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { t } from "../tokens";
import { Section, SectionHead, SourceTag } from "../primitives";

const tileStyle: React.CSSProperties = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: t.space.md,
  padding: t.space.lg,
  background: t.color.surface,
  border: `1px solid ${t.color.hairline}`,
  borderRadius: t.radius.lg,
  overflow: "hidden",
  minHeight: 220,
};

function Tile({
  span,
  children,
  height,
}: {
  span: number;
  children: React.ReactNode;
  height?: number | string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: t.ease }}
      whileHover={{ borderColor: t.color.hairlineStrong }}
      style={{
        ...tileStyle,
        gridColumn: `span ${span}`,
        minHeight: height ?? 220,
      }}
    >
      {children}
    </motion.div>
  );
}

function TileTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        margin: 0,
        fontFamily: t.font.display,
        fontSize: t.size.h3,
        fontWeight: 620,
        letterSpacing: "-0.02em",
        color: t.color.text,
      }}
    >
      {children}
    </h3>
  );
}

function TileCopy({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: t.font.body,
        fontSize: 13.5,
        lineHeight: 1.55,
        color: t.color.textMuted,
        maxWidth: "44ch",
      }}
    >
      {children}
    </p>
  );
}

const mockRow: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: t.space.md,
  padding: "8px 0",
  borderBottom: `1px solid ${t.color.hairline}`,
  fontFamily: t.font.mono,
  fontSize: 12.5,
  color: t.color.text,
  fontVariantNumeric: "tabular-nums",
};

export function Capabilities() {
  return (
    <Section id="capabilities">
      <div style={{ marginBottom: t.space.xxl }}>
        <SectionHead
          index="01 / capabilities"
          title="One agent, the whole Solana surface."
          lead="Market reads from CoinGecko, verification on-chain, and actions you sign yourself. Each tile below shows the kind of thing it does, not a screenshot of a slide deck."
        />
      </div>

      <div className="sentinel-bento" style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: t.space.md }}>
        {/* Token research — spans wide, carries the source-label principle */}
        <Tile span={5}>
          <TileTitle>Token research</TileTitle>
          <TileCopy>
            Price, liquidity, volume and holder data for any token, including long-tail listings
            most tools ignore. Every number carries its source label.
          </TileCopy>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column" }}>
            <div style={mockRow}>
              <span style={{ color: t.color.textMuted }}>Holders</span>
              <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                12,408 <SourceTag source="on-chain" />
              </span>
            </div>
            <div style={mockRow}>
              <span style={{ color: t.color.textMuted }}>Categories</span>
              <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                Solana Meme <SourceTag source="coingecko" />
              </span>
            </div>
            <div style={{ ...mockRow, borderBottom: "none" }}>
              <span style={{ color: t.color.textMuted }}>From ATH</span>
              <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                −96.9% <SourceTag source="coingecko" />
              </span>
            </div>
            <div style={{ display: "flex", height: 10, borderRadius: t.radius.full, overflow: "hidden", marginTop: 8 }}>
              <div style={{ width: "17%", background: t.color.accent }} />
              <div style={{ width: "26%", background: "rgba(233,235,226,0.28)" }} />
              <div style={{ width: "18%", background: "rgba(233,235,226,0.18)" }} />
              <div style={{ flex: 1, background: "rgba(233,235,226,0.08)" }} />
            </div>
            <span style={{ fontFamily: t.font.mono, fontSize: 10.5, color: t.color.textDim, marginTop: 6 }}>
              supply share · largest holders first
            </span>
          </div>
        </Tile>

        {/* Wallet scanning */}
        <Tile span={4}>
          <TileTitle>Wallet scanning</TileTitle>
          <TileCopy>
            Portfolio risk in one pass: concentration, stale positions, exposure to thin liquidity.
          </TileCopy>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column" }}>
            {[
              { addr: "7xKp…d9Ff", bal: "14.2 SOL", level: "pass" as const },
              { addr: "9mQo…r2Ta", bal: "3.1 SOL", level: "warn" as const },
              { addr: "CbN4…wL7z", bal: "0.8 SOL", level: "pass" as const },
            ].map((w) => (
              <div key={w.addr} style={mockRow}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: t.radius.full,
                      background: w.level === "pass" ? t.color.pass : t.color.accent,
                    }}
                  />
                  {w.addr}
                </span>
                <span style={{ color: t.color.textMuted }}>{w.bal}</span>
              </div>
            ))}
          </div>
        </Tile>

        {/* Alerts */}
        <Tile span={3}>
          <TileTitle>Alerts</TileTitle>
          <TileCopy>On-chain rules you define. Triggered events land as a Telegram message.</TileCopy>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: t.space.sm }}>
            {["top-10 > 60%", "liquidity −30%", "wallet sends > 5 SOL"].map((rule) => (
              <span
                key={rule}
                style={{
                  display: "inline-flex",
                  padding: "6px 10px",
                  background: t.color.surface2,
                  border: `1px solid ${t.color.hairlineStrong}`,
                  borderRadius: t.radius.sm,
                  fontFamily: t.font.mono,
                  fontSize: 11.5,
                  color: t.color.text,
                  width: "fit-content",
                }}
              >
                {rule}
              </span>
            ))}
          </div>
        </Tile>

        {/* Swaps */}
        <Tile span={5}>
          <TileTitle>Swaps &amp; limit orders</TileTitle>
          <TileCopy>
            Jupiter swaps and limit orders, quoted with slippage and fees shown before you sign.
          </TileCopy>
          <div
            style={{
              marginTop: "auto",
              display: "flex",
              flexDirection: "column",
              gap: t.space.sm,
              background: t.color.baseDeep,
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.md,
              padding: t.space.md,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: t.font.mono, fontSize: 13 }}>
              <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <ArrowUpRight size={13} strokeWidth={2} style={{ color: t.color.textDim }} /> 1.00 SOL
              </span>
              <ArrowDownLeft size={13} strokeWidth={2} style={{ color: t.color.accent }} />
              <span>234.5 SLRP</span>
            </div>
            <div style={{ display: "flex", gap: t.space.sm, flexWrap: "wrap", fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim }}>
              <span>route · Jupiter</span>
              <span>slippage · 0.5%</span>
              <span>fee · shown before sign</span>
            </div>
          </div>
        </Tile>

        {/* NFTs */}
        <Tile span={3}>
          <TileTitle>NFTs</TileTitle>
          <TileCopy>
            Metaplex collections, Magic Eden and Tensor listings: mint, list, delist.
          </TileCopy>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column" }}>
            <div style={mockRow}>
              <span style={{ color: t.color.textMuted }}>Collection</span>
              <span>Degradees</span>
            </div>
            <div style={{ ...mockRow, borderBottom: "none" }}>
              <span style={{ color: t.color.textMuted }}>Floor</span>
              <span>1.2 SOL</span>
            </div>
          </div>
        </Tile>

        {/* Blinks */}
        <Tile span={4}>
          <TileTitle>Blinks</TileTitle>
          <TileCopy>Execute Solana Actions from chat, after you read what they do.</TileCopy>
          <div
            style={{
              marginTop: "auto",
              padding: t.space.md,
              background: t.color.baseDeep,
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.md,
              fontFamily: t.font.mono,
              fontSize: 11.5,
              color: t.color.textMuted,
              wordBreak: "break-all",
              lineHeight: 1.6,
            }}
          >
            <span style={{ color: t.color.accent }}>solana-action:</span>
            example.dev/api/actions/swap?…
          </div>
        </Tile>

        {/* Domains — full-width strip */}
        <Tile span={12} height="auto">
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: t.space.lg, alignItems: "center", minHeight: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: t.space.sm }}>
              <TileTitle>Domains</TileTitle>
              <TileCopy>Resolve, register and manage .sol names.</TileCopy>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: t.space.md, fontFamily: t.font.mono, fontSize: 13, color: t.color.text, minWidth: 0, flexWrap: "wrap" }}>
              <span style={{ color: t.color.accent }}>sloppy.sol</span>
              <span style={{ color: t.color.textDim }}>resolves to</span>
              <span>7xKp…d9Ff</span>
            </div>
            <span style={{ fontFamily: t.font.mono, fontSize: 11, color: t.color.textDim, whiteSpace: "nowrap" }}>
              SNS
            </span>
          </div>
        </Tile>
      </div>
    </Section>
  );
}
