"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Menu } from "lucide-react";
import { t } from "../tokens";
import { Logo } from "../Logo";
import { Sheet, Btn } from "../primitives";
import { WalletConnect } from "../WalletConnect";

const links = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#alerts", label: "Alerts" },
  { href: "#security", label: "Security" },
];

export function Nav() {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        height: t.navHeight,
        display: "flex",
        alignItems: "center",
        background: scrolled ? "rgba(10,11,9,0.82)" : "rgba(10,11,9,0)",
        backdropFilter: scrolled ? "blur(12px)" : undefined,
        WebkitBackdropFilter: scrolled ? "blur(12px)" : undefined,
        borderBottom: `1px solid ${scrolled ? t.color.hairline : "transparent"}`,
        transition: `background ${t.dur.base}ms ${"cubic-bezier(0.16,0.84,0.3,1)"}, border-color ${t.dur.base}ms linear`,
      }}
    >
      <nav
        aria-label="Primary"
        style={{
          width: "100%",
          maxWidth: t.maxWidth,
          margin: "0 auto",
          padding: `0 ${t.space.lg}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: t.space.xl,
        }}
      >
        <Link href="/" aria-label="LongTail Sentinel home">
          <Logo />
        </Link>

        <div className="sentinel-nav-links">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              style={{
                fontFamily: t.font.body,
                fontSize: 13.5,
                fontWeight: 500,
                color: t.color.textMuted,
                textDecoration: "none",
                transition: `color ${t.dur.fast}ms linear`,
              }}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: t.space.sm }}>
          <span className="sentinel-nav-connect">
            <WalletConnect />
          </span>
          <button
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="sentinel-nav-burger"
            style={{
              appearance: "none",
              width: 40,
              height: 40,
              placeItems: "center",
              background: "transparent",
              border: `1px solid ${t.color.hairlineStrong}`,
              borderRadius: t.radius.md,
              color: t.color.text,
              cursor: "pointer",
            }}
          >
            <Menu size={17} strokeWidth={1.75} />
          </button>
        </div>
      </nav>

      <Sheet open={open} onOpenChange={setOpen} label="Menu">
        <div style={{ display: "flex", flexDirection: "column", gap: t.space.base }}>
          {links.map((l, i) => (
            <motion.a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 * i + 0.06, duration: 0.3, ease: t.ease }}
              style={{
                fontFamily: t.font.display,
                fontSize: 22,
                fontWeight: 560,
                letterSpacing: "-0.02em",
                color: t.color.text,
                textDecoration: "none",
              }}
            >
              {l.label}
            </motion.a>
          ))}
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: t.space.md }}>
          <WalletConnect size="lg" />
          <Btn variant="secondary" size="lg" href="/app">
            Open app
          </Btn>
        </div>
      </Sheet>
    </header>
  );
}
