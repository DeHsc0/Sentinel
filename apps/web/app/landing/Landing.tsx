"use client";

import { t } from "./tokens";
import { Nav } from "./sections/Nav";
import { Hero } from "./sections/Hero";
import { Capabilities } from "./sections/Capabilities";
import { HowItWorks } from "./sections/HowItWorks";
import { Alerts } from "./sections/Alerts";
import { DataStrip } from "./sections/DataStrip";
import { Security } from "./sections/Security";
import { FinalCta } from "./sections/FinalCta";
import { Footer } from "./sections/Footer";

const globalCss = `
  [data-landing] { scroll-behavior: smooth; }
  [data-landing] ::selection { background: ${t.color.accentSoft}; color: ${t.color.text}; }
  [data-landing] :focus-visible { outline: 2px dashed ${t.color.accent}; outline-offset: 2px; }
  [data-landing] .sentinel-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
  [data-landing] .sentinel-scroll::-webkit-scrollbar-thumb { background: ${t.color.hairlineStrong}; border-radius: 999px; }
  [data-landing] .sentinel-scroll::-webkit-scrollbar-track { background: transparent; }

  @keyframes sentinel-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
  @keyframes sentinel-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }

  .sentinel-nav-links { display: flex; align-items: center; gap: 32px; }
  .sentinel-nav-burger { display: none; }

  @media (max-width: 1024px) {
    .sentinel-hero-grid { grid-template-columns: 1fr !important; padding-top: ${t.space.xxl}px !important; }
    .sentinel-alerts-split { grid-template-columns: 1fr !important; gap: ${t.space.xxl}px !important; }
    .sentinel-datastrip { grid-template-columns: 1fr !important; gap: ${t.space.xl}px !important; }
    .sentinel-bento > div:nth-child(1) { grid-column: span 12 !important; }
    .sentinel-bento > div:nth-child(4) { grid-column: span 12 !important; }
    .sentinel-bento > div:nth-child(7) { grid-column: span 12 !important; }
    .sentinel-bento > div:nth-child(2), .sentinel-bento > div:nth-child(3),
    .sentinel-bento > div:nth-child(5), .sentinel-bento > div:nth-child(6) { grid-column: span 6 !important; }
  }

  @media (max-width: 900px) {
    .sentinel-nav-links { display: none; }
    .sentinel-nav-burger { display: grid; }
    .sentinel-footer-grid { grid-template-columns: 1fr 1fr !important; }
    .sentinel-footer-grid > div:first-child { grid-column: span 2; }
  }

  @media (max-width: 768px) {
    .sentinel-bento > div { grid-column: span 12 !important; }
    .sentinel-bento > div { min-height: 0 !important; }
  }

  @media (max-width: 640px) {
    .sentinel-rule-row { grid-template-columns: 1fr !important; }
    .sentinel-rule-row input { font-size: 16px !important; }
    .sentinel-footer-grid { grid-template-columns: 1fr !important; }
    .sentinel-footer-grid > div:first-child { grid-column: auto; }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-landing] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
    [data-landing] { scroll-behavior: auto; }
  }
`;

export function Landing() {
  return (
    <div
      data-landing="true"
      style={{
        minHeight: "100svh",
        background: t.color.base,
        color: t.color.text,
        fontFamily: t.font.body,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: globalCss }} />

      <Nav />
      <main>
        <Hero />
        <Capabilities />
        <HowItWorks />
        <Alerts />
        <DataStrip />
        <Security />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
