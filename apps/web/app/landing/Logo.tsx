import { t } from "./tokens";

export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="24" height="24" rx="7" stroke="url(#ls-g)" strokeWidth="1.6" />
      <path d="M5 16.5 L10.5 10.5 L14 14 L21 6.5" stroke="#F5A524" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="21" cy="6.5" r="2.2" fill="#F5A524" />
      <path d="M5 21 H21" stroke="rgba(233,235,226,0.25)" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="2.5 3.5" />
      <defs>
        <linearGradient id="ls-g" x1="0" y1="0" x2="26" y2="26">
          <stop stopColor="rgba(233,235,226,0.45)" />
          <stop offset="1" stopColor="rgba(233,235,226,0.15)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 8 : 10,
        textDecoration: "none",
      }}
    >
      <LogoMark size={compact ? 22 : 26} />
      <span
        style={{
          fontFamily: t.font.display,
          fontWeight: 660,
          fontSize: compact ? 14 : 16,
          letterSpacing: "-0.02em",
          color: t.color.text,
          whiteSpace: "nowrap",
        }}
      >
        LongTail Sentinel
      </span>
    </span>
  );
}
