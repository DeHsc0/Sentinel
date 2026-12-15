"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, X } from "lucide-react";
import { t } from "./tokens";

/* ---------------------------------- Button --------------------------------- */

type BtnProps = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
} & React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string };

const btnBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: t.space.sm,
  border: "1px solid transparent",
  borderRadius: t.radius.md,
  fontFamily: t.font.body,
  fontSize: 14,
  fontWeight: 550,
  letterSpacing: "-0.01em",
  cursor: "pointer",
  textDecoration: "none",
  whiteSpace: "nowrap",
  userSelect: "none",
};

const btnSizes: Record<string, React.CSSProperties> = {
  md: { height: 40, padding: "0 16px" },
  lg: { height: 48, padding: "0 22px", fontSize: 15 },
};

const btnVariants: Record<string, React.CSSProperties> = {
  primary: {
    background: t.color.accent,
    color: "#151005",
    borderColor: t.color.accent,
  },
  secondary: {
    background: "transparent",
    color: t.color.text,
    borderColor: t.color.hairlineStrong,
  },
  ghost: {
    background: "transparent",
    color: t.color.textMuted,
    borderColor: "transparent",
  },
};

export function Btn({
  variant = "primary",
  size = "md",
  style,
  children,
  href,
  ...rest
}: BtnProps) {
  const styleProp = { ...btnBase, ...btnSizes[size], ...btnVariants[variant], ...style };

  if (href) {
    return (
      <a href={href} style={styleProp} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <button style={styleProp} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}

/* --------------------------------- Panel ----------------------------------- */

export function Panel({
  style,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      style={{
        background: t.color.surface,
        border: `1px solid ${t.color.hairline}`,
        borderRadius: t.radius.lg,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ------------------------------- Source tags -------------------------------- */

export function SourceTag({ source }: { source: "coingecko" | "on-chain" }) {
  const label = source === "coingecko" ? "CoinGecko" : "On-chain";
  const isOnchain = source === "on-chain";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: t.font.mono,
        fontSize: 11,
        letterSpacing: "0.02em",
        padding: "2px 8px",
        borderRadius: t.radius.full,
        color: isOnchain ? t.color.info : t.color.textMuted,
        background: isOnchain ? t.color.infoSoft : "rgba(233,235,226,0.06)",
        border: `1px solid ${isOnchain ? "rgba(143,165,199,0.3)" : t.color.hairline}`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

export function StatusPill({
  level,
  label,
}: {
  level: "pass" | "warn" | "risk";
  label: string;
}) {
  const colors = {
    pass: { fg: t.color.pass, bg: t.color.passSoft, bd: "rgba(76,195,138,0.35)" },
    warn: { fg: t.color.accent, bg: t.color.accentSoft, bd: t.color.accentBorder },
    risk: { fg: t.color.risk, bg: t.color.riskSoft, bd: "rgba(229,72,77,0.35)" },
  }[level];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontFamily: t.font.mono,
        fontSize: 11,
        letterSpacing: "0.02em",
        padding: "2px 8px",
        borderRadius: t.radius.full,
        color: colors.fg,
        background: colors.bg,
        border: `1px solid ${colors.bd}`,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: t.radius.full,
          background: colors.fg,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}

/* ------------------------- Radix Dialog (styled shell) ----------------------- */

export function Sheet({
  open,
  onOpenChange,
  children,
  label,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: "rgba(7,8,6,0.7)",
            backdropFilter: "blur(4px)",
          }}
        />
        <DialogPrimitive.Content
          aria-label={label}
          style={{
            position: "fixed",
            zIndex: 91,
            top: 0,
            right: 0,
            bottom: 0,
            width: "min(360px, 88vw)",
            background: t.color.surface,
            borderLeft: `1px solid ${t.color.hairlineStrong}`,
            display: "flex",
            flexDirection: "column",
            padding: t.space.xl,
            gap: t.space.xl,
            outline: "none",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <DialogPrimitive.Title
              style={{
                fontFamily: t.font.display,
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                color: t.color.text,
                margin: 0,
              }}
            >
              {label}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <button
                aria-label="Close menu"
                style={{
                  appearance: "none",
                  background: "transparent",
                  border: `1px solid ${t.color.hairlineStrong}`,
                  borderRadius: t.radius.md,
                  width: 32,
                  height: 32,
                  display: "grid",
                  placeItems: "center",
                  color: t.color.textMuted,
                  cursor: "pointer",
                }}
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ------------------------- Radix Select (styled field) ---------------------- */

export function SelectField({
  value,
  onValueChange,
  options,
  ariaLabel,
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        style={{
          appearance: "none",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          height: 40,
          padding: "0 12px",
          fontFamily: t.font.mono,
          fontSize: 13,
          color: t.color.text,
          background: t.color.surface2,
          border: `1px solid ${t.color.hairlineStrong}`,
          borderRadius: t.radius.md,
          cursor: "pointer",
          width: "100%",
          minWidth: 0,
        }}
      >
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon>
          <ChevronDown size={14} strokeWidth={1.75} style={{ color: t.color.textDim, flexShrink: 0 }} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          style={{
            zIndex: 60,
            minWidth: "var(--radix-select-trigger-width)",
            background: t.color.surface3,
            border: `1px solid ${t.color.hairlineStrong}`,
            borderRadius: t.radius.md,
            padding: 4,
            boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
          }}
        >
          <SelectPrimitive.Viewport>
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "8px 10px",
                  fontFamily: t.font.mono,
                  fontSize: 13,
                  color: t.color.text,
                  borderRadius: t.radius.sm,
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check size={13} strokeWidth={2} style={{ color: t.color.accent }} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

/* --------------------------------- Section ---------------------------------- */

export function Section({
  id,
  children,
  style,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      id={id}
      style={{
        maxWidth: t.maxWidth,
        margin: "0 auto",
        padding: `${t.space.section}px ${t.space.lg}px`,
        scrollMarginTop: t.navHeight + 24,
        ...style,
      }}
      {...rest}
    >
      {children}
    </section>
  );
}

export function SectionHead({
  index,
  title,
  lead,
}: {
  index: string;
  title: string;
  lead?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: t.space.md, maxWidth: 720 }}>
      <span
        style={{
          fontFamily: t.font.mono,
          fontSize: t.size.mono,
          color: t.color.textDim,
          letterSpacing: "0.04em",
        }}
      >
        {index}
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
        {title}
      </h2>
      {lead && (
        <p
          style={{
            margin: 0,
            fontFamily: t.font.body,
            fontSize: t.size.body + 1,
            lineHeight: 1.6,
            color: t.color.textMuted,
            maxWidth: "62ch",
          }}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
